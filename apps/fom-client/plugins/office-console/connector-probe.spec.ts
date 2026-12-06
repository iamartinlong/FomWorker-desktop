import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { ConnectorSpec } from './connector-bundle.ts'
import { probeConnector } from './connector-probe.ts'

let dir = ''
beforeAll(() => { dir = mkdtempSync(join(tmpdir(), 'fom-probe-')) })
afterAll(() => { rmSync(dir, { recursive: true, force: true }) })

function spec(over: Partial<ConnectorSpec> & { config: Record<string, unknown> }): ConnectorSpec {
  return { slug: 'fake', name: 'Fake', description: '', serverName: 'fake', transport: 'stdio', ...over }
}

const FAKE_SERVER = `
let buf = ''
process.stdin.setEncoding('utf8')
process.stdin.on('data', (chunk) => {
  buf += chunk
  let i = buf.indexOf('\\n')
  while (i >= 0) {
    const line = buf.slice(0, i).trim()
    buf = buf.slice(i + 1)
    i = buf.indexOf('\\n')
    if (line === '') continue
    let msg
    try { msg = JSON.parse(line) } catch { continue }
    if (msg.method === 'initialize') {
      process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: msg.id, result: { protocolVersion: '2024-11-05', capabilities: { tools: {} }, serverInfo: { name: 'fake', version: '1' } } }) + '\\n')
    } else if (msg.method === 'tools/list') {
      process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: msg.id, result: { tools: [{ name: 'ping' }, { name: 'echo' }] } }) + '\\n')
    }
  }
})
`

describe('office-console · 连接器探活', () => {
  it('stdio：initialize → tools/list 返回工具名', async () => {
    const script = join(dir, 'fake-mcp.cjs')
    writeFileSync(script, FAKE_SERVER)
    const result = await probeConnector(spec({ config: { command: process.execPath, args: [script] } }), 10000)
    expect(result.ok).toBe(true)
    expect(result.tools).toEqual(['ping', 'echo'])
    expect(result.ms).toBeGreaterThanOrEqual(0)
  })

  it('stdio：缺 command ⇒ 直接报错', async () => {
    const result = await probeConnector(spec({ config: {} }), 2000)
    expect(result.ok).toBe(false)
    expect(result.error).toContain('command')
  })

  it('stdio：进程不响应 ⇒ 超时', async () => {
    const script = join(dir, 'silent.cjs')
    writeFileSync(script, 'process.stdin.resume(); setInterval(() => {}, 1000)')
    const result = await probeConnector(spec({ config: { command: process.execPath, args: [script] } }), 800)
    expect(result.ok).toBe(false)
    expect(result.error).toContain('超时')
  }, 10000)

  it('未知传输 ⇒ 报错', async () => {
    const result = await probeConnector(spec({ transport: 'sse', config: {} }), 1000)
    expect(result.ok).toBe(false)
    expect(result.error).toContain('不支持的传输')
  })
})
