/**
 * **连接器健康快照**（落盘）：最后一次「测试连接」的结果，供卡片显示「上次通过/失败 + 时间」。
 *
 * 为什么落盘：测试结果只存在页面内存里，重开面板就丢；用户没法判断「上次还是通的」。
 * 存 `$DSH_HOME/office/connector-health.json`（与其它控制台状态同目录）。
 *
 * 纯函数 + 文件读写，无内核依赖；最多保留 100 条（按写入顺序淘汰最旧）。
 */

import { join } from 'node:path'
import { readJsonFile, writeJsonFile } from './persist.ts'

/** 一个连接器的最后一次测活结果。 */
export interface ConnectorHealth {
  readonly ok: boolean
  /** 通过时探测到的工具名（可选，最多前 20 个）。 */
  readonly tools?: readonly string[]
  /** 失败原因（通过时没有）。 */
  readonly error?: string
  /** 耗时（毫秒）。 */
  readonly ms: number
  /** 记录时间（ISO 8601）。 */
  readonly at: string
}

/** 健康快照文件名（在 `$DSH_HOME/office/` 下）。 */
export const CONNECTOR_HEALTH_FILE = 'connector-health.json'

/** 最多保留多少条（超出按写入顺序淘汰最旧）。 */
const MAX_ENTRIES = 100

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return typeof value === 'object' && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>) : undefined
}

/**
 * 读健康快照（坏文件 / 缺文件 ⇒ 空对象）。
 * @param dir - 状态目录（`consoleStateDir()`）。
 * @returns slug → 结果。
 */
export function readConnectorHealth(dir: string): Record<string, ConnectorHealth> {
  const raw = readJsonFile<unknown>(join(dir, CONNECTOR_HEALTH_FILE))
  const record = asRecord(raw)
  if (record === undefined) return {}
  const out: Record<string, ConnectorHealth> = {}
  for (const [slug, value] of Object.entries(record)) {
    const item = asRecord(value)
    if (item === undefined) continue
    const at = typeof item.at === 'string' ? item.at : ''
    const ms = typeof item.ms === 'number' && Number.isFinite(item.ms) ? item.ms : 0
    if (at === '') continue
    out[slug] = {
      ok: item.ok === true,
      ...(Array.isArray(item.tools) ? { tools: item.tools.filter((name): name is string => typeof name === 'string') } : {}),
      ...(typeof item.error === 'string' && item.error !== '' ? { error: item.error } : {}),
      ms,
      at,
    }
  }
  return out
}

/**
 * 记录一次测活结果（覆盖同 slug），并按上限淘汰最旧。
 * @param dir - 状态目录。
 * @param slug - 连接器 slug。
 * @param entry - 结果。
 * @returns 写入后的全量快照（便于调用方直接回给界面）。
 */
export function recordConnectorHealth(dir: string, slug: string, entry: ConnectorHealth): Record<string, ConnectorHealth> {
  const current = readConnectorHealth(dir)
  const merged: Record<string, ConnectorHealth> = { ...current, [slug]: entry }
  const slugs = Object.keys(merged)
  if (slugs.length > MAX_ENTRIES) {
    // 按时间淘汰最旧（ISO 字符串可直接比较）
    slugs.sort((a, b) => Date.parse(merged[a]?.at ?? '') - Date.parse(merged[b]?.at ?? ''))
    for (const stale of slugs.slice(0, slugs.length - MAX_ENTRIES)) delete merged[stale]
  }
  writeJsonFile(join(dir, CONNECTOR_HEALTH_FILE), merged)
  return merged
}
