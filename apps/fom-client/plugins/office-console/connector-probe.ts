/**
 * **连接器探活**：对用户自建 MCP 连接器做一次真实的 `initialize → tools/list`。
 *
 * 只用于「测试连接」按钮：超时 8 秒、只读（不调用工具）、结束即杀子进程。
 * 支持两种传输：`stdio`（拉起命令）与 `streamable-http`（POST JSON-RPC）。
 */

import { spawn } from 'node:child_process'
import type { ConnectorSpec } from './connector-bundle.ts'

/** 探活结果。 */
export interface ProbeResult {
  readonly ok: boolean
  readonly transport: string
  /** 工具名（成功时）。 */
  readonly tools?: readonly string[]
  /** 失败原因（失败时）。 */
  readonly error?: string
  readonly ms: number
}

interface JsonRpcResponse {
  readonly id?: unknown
  readonly result?: { readonly tools?: readonly { readonly name?: unknown }[] }
  readonly error?: { readonly message?: unknown }
}

function toolsOf(message: JsonRpcResponse): string[] | undefined {
  const tools = message.result?.tools
  if (!Array.isArray(tools)) return undefined
  return tools.map((tool) => (typeof tool.name === 'string' ? tool.name : '')).filter((name) => name !== '')
}

/**
 * stdio 探活：按换行分隔的 JSON-RPC 与子进程对话。
 * @param spec - 连接器规格（`config.command` / `args` / `env` / `cwd`）。
 * @param timeoutMs - 总超时。
 * @returns 探活结果。
 */
async function probeStdio(spec: ConnectorSpec, timeoutMs: number): Promise<ProbeResult> {
  const started = Date.now()
  const config = spec.config
  const command = typeof config.command === 'string' ? config.command.trim() : ''
  if (command === '') return { ok: false, transport: spec.transport, error: '缺少启动命令（command）', ms: 0 }
  const args = Array.isArray(config.args) ? config.args.filter((arg): arg is string => typeof arg === 'string') : []
  const env = typeof config.env === 'object' && config.env !== null && !Array.isArray(config.env)
    ? config.env as Record<string, unknown>
    : {}
  const cwd = typeof config.cwd === 'string' && config.cwd !== '' ? config.cwd : undefined
  const extraEnv: Record<string, string> = {}
  for (const [key, value] of Object.entries(env)) if (typeof value === 'string') extraEnv[key] = value
  const child = spawn(command, args, {
    cwd,
    env: { ...process.env, ...extraEnv },
    windowsHide: true,
    // Windows 下裸命令（npx / node）需要 shell 解析；带路径的可执行文件不要 shell（避免空格被拆）。
    shell: process.platform === 'win32' && !/[\\/]/u.test(command),
  })
  return await new Promise<ProbeResult>((resolve) => {
    let buffer = ''
    let settled = false
    let stderr = ''
    const finish = (result: Omit<ProbeResult, 'transport' | 'ms'>): void => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      child.kill()
      resolve({ transport: spec.transport, ms: Date.now() - started, ...result })
    }
    const timer = setTimeout(() => finish({ ok: false, error: `连接超时（${timeoutMs}ms）${stderr === '' ? '' : `：${stderr.slice(-200)}`}` }), timeoutMs)
    child.on('error', (error) => finish({ ok: false, error: `启动失败：${String(error.message)}` }))
    child.on('exit', (code) => {
      if (!settled) finish({ ok: false, error: `进程提前退出（code=${String(code)}）${stderr === '' ? '' : `：${stderr.slice(-200)}`}` })
    })
    child.stderr.on('data', (chunk: Buffer) => { stderr = `${stderr}${chunk.toString('utf8')}`.slice(-2000) })
    const send = (payload: Record<string, unknown>): void => {
      try { child.stdin.write(`${JSON.stringify(payload)}\n`) } catch { /* 管道已关：交给 exit/timeout */ }
    }
    child.stdout.on('data', (chunk: Buffer) => {
      buffer += chunk.toString('utf8')
      let index = buffer.indexOf('\n')
      while (index >= 0) {
        const line = buffer.slice(0, index).trim()
        buffer = buffer.slice(index + 1)
        index = buffer.indexOf('\n')
        if (line === '') continue
        let message: JsonRpcResponse
        try { message = JSON.parse(line) as JsonRpcResponse } catch { continue }
        if (message.id === 1) {
          send({ jsonrpc: '2.0', method: 'notifications/initialized' })
          send({ jsonrpc: '2.0', id: 2, method: 'tools/list' })
          continue
        }
        if (message.id === 2) {
          const tools = toolsOf(message)
          if (tools === undefined) finish({ ok: false, error: message.error?.message !== undefined ? String(message.error.message) : 'tools/list 返回异常' })
          else finish({ ok: true, tools })
        }
      }
    })
    send({
      jsonrpc: '2.0',
      id: 1,
      method: 'initialize',
      params: { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'fomworker-connector-probe', version: '1.0.0' } },
    })
  })
}

/**
 * streamable-http 探活：POST `initialize` → `tools/list`（兼容 JSON 与 SSE 响应）。
 * @param spec - 连接器规格（`config.url` / `headers`）。
 * @param timeoutMs - 单次请求超时。
 * @returns 探活结果。
 */
async function probeHttp(spec: ConnectorSpec, timeoutMs: number): Promise<ProbeResult> {
  const started = Date.now()
  const config = spec.config
  const url = typeof config.url === 'string' ? config.url.trim() : ''
  if (url === '') return { ok: false, transport: spec.transport, error: '缺少服务地址（url）', ms: 0 }
  const headers: Record<string, string> = { 'content-type': 'application/json', accept: 'application/json, text/event-stream' }
  if (typeof config.headers === 'object' && config.headers !== null && !Array.isArray(config.headers)) {
    for (const [key, value] of Object.entries(config.headers)) if (typeof value === 'string') headers[key] = value
  }
  const call = async (payload: Record<string, unknown>, sessionId?: string): Promise<{ message: JsonRpcResponse; sessionId?: string }> => {
    const response = await fetch(url, {
      method: 'POST',
      headers: sessionId === undefined ? headers : { ...headers, 'mcp-session-id': sessionId },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(timeoutMs),
    })
    const nextSession = response.headers.get('mcp-session-id') ?? sessionId
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const text = await response.text()
    if ((response.headers.get('content-type') ?? '').includes('text/event-stream')) {
      for (const line of text.split('\n')) {
        if (!line.startsWith('data:')) continue
        try { return { message: JSON.parse(line.slice(5).trim()) as JsonRpcResponse, sessionId: nextSession } } catch { /* 跳过坏事件 */ }
      }
      throw new Error('SSE 响应里没有 JSON-RPC 数据')
    }
    return { message: JSON.parse(text) as JsonRpcResponse, sessionId: nextSession }
  }
  try {
    const init = await call({
      jsonrpc: '2.0',
      id: 1,
      method: 'initialize',
      params: { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'fomworker-connector-probe', version: '1.0.0' } },
    })
    if (init.message.error !== undefined) throw new Error(String(init.message.error.message ?? 'initialize 失败'))
    await call({ jsonrpc: '2.0', method: 'notifications/initialized' }, init.sessionId).catch(() => undefined)
    const list = await call({ jsonrpc: '2.0', id: 2, method: 'tools/list' }, init.sessionId)
    const tools = toolsOf(list.message)
    if (tools === undefined) throw new Error(list.message.error?.message !== undefined ? String(list.message.error.message) : 'tools/list 返回异常')
    return { ok: true, transport: spec.transport, tools, ms: Date.now() - started }
  } catch (error) {
    return { ok: false, transport: spec.transport, error: String((error as Error)?.message ?? error), ms: Date.now() - started }
  }
}

/**
 * 探活一个连接器。
 * @param spec - 连接器规格。
 * @param timeoutMs - 超时（缺省 8000）。
 * @returns 结果（不抛）。
 */
export async function probeConnector(spec: ConnectorSpec, timeoutMs = 8000): Promise<ProbeResult> {
  if (spec.transport === 'stdio') return await probeStdio(spec, timeoutMs)
  if (spec.transport === 'streamable-http') return await probeHttp(spec, timeoutMs)
  return { ok: false, transport: spec.transport, error: `不支持的传输：${spec.transport}`, ms: 0 }
}
