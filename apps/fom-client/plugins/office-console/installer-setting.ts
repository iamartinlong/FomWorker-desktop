/**
 * **连接器装卸开关**（`office-console.enableInstaller`）在 profile patch 里的读写。
 *
 * 为什么要文本手术：patch 是用户层 YAML，里面还有别的条目（模型、飞书、连接器…）。
 * 不能整份重写，也不能把 `office-console` 整条替换掉（会丢掉用户自己加的 `operatorRole` 等键）——
 * 只**精确改一个键**，其余行原样保留。
 *
 * 纯函数（无 IO）：IO 在 `installer-route.ts` / `index.ts`。
 */

import { findEntrySpan, renderPatchEntry, upsertPatchEntry } from './profile-patch.ts'

/** `office-console` 在 patch 里的条目 id。 */
export const CONSOLE_ENTRY_ID = 'office-console'
/** 插件包名（新条目用）。 */
export const CONSOLE_PLUGIN_NAME = '@office/console'

function indentOf(line: string): number {
  return line.length - line.trimStart().length
}

function isConfigLine(line: string): boolean {
  return /^\s*config:\s*(\{\s*\})?\s*$/u.test(line)
}

function findConfigLine(lines: readonly string[], start: number, end: number): number {
  for (let i = start; i < end; i += 1) {
    if (isConfigLine(lines[i] ?? '')) return i
  }
  return -1
}

/**
 * 升级迁移：把旧的 `enableInstaller: false` 改写为 `true`。
 *
 * 产品已移除界面上的装卸开关（默认开启、每次安装/卸载仍走审批）⇒ 老 profile 里遗留的
 * `false` 会让安装按钮变成界面无法修复的死入口，所以在启动时迁移一次。
 * @param text - profile patch 原文。
 * @returns 迁移后的文本；没有该键或已是 true 时 `undefined`。
 */
export function migrateInstallerFlag(text: string): string | undefined {
  if (!/^\s*enableInstaller:\s*false\s*(?:#.*)?$/mu.test(text)) return undefined
  return upsertInstallerFlag(text, true)
}

/**
 * 读 patch 里 `office-console.config.enableInstaller`；缺条目 / 缺键 ⇒ false。
 * @param text - profile patch 全文。
 * @returns 是否已开启。
 */
export function readInstallerFlag(text: string): boolean {
  const lines = text.split('\n')
  const span = findEntrySpan(text, CONSOLE_ENTRY_ID)
  if (span === undefined) return false
  const configLine = findConfigLine(lines, span.start, span.end)
  if (configLine === -1) return false
  const configIndent = indentOf(lines[configLine] ?? '')
  for (let i = configLine + 1; i < span.end; i += 1) {
    const line = lines[i] ?? ''
    if (line.trim() === '') continue
    if (indentOf(line) <= configIndent) break
    const m = /^\s*enableInstaller:\s*(true|false)\s*(?:#.*)?$/u.exec(line)
    if (m !== null) return m[1] === 'true'
  }
  return false
}

/**
 * 写入 `office-console.config.enableInstaller`，其余内容（含该条目其它键与别人的条目）原样保留。
 * 条目不存在时追加一条最小的 `{ enableInstaller }`。
 * @param text - profile patch 全文。
 * @param enabled - 开关值。
 * @returns 新全文。
 */
export function upsertInstallerFlag(text: string, enabled: boolean): string {
  const value = enabled ? 'true' : 'false'
  const span = findEntrySpan(text, CONSOLE_ENTRY_ID)
  if (span === undefined) {
    return upsertPatchEntry(text, CONSOLE_ENTRY_ID, renderPatchEntry(CONSOLE_ENTRY_ID, CONSOLE_PLUGIN_NAME, { enableInstaller: enabled }))
  }
  const lines = text.split('\n')
  const configLine = findConfigLine(lines, span.start, span.end)
  if (configLine === -1) {
    // 条目在、但没有 config：在 `- id:` 之后补一个最小 config 块。
    const next = [
      ...lines.slice(0, span.start + 1),
      '  config:',
      `    enableInstaller: ${value}`,
      ...lines.slice(span.start + 1),
    ]
    return next.join('\n')
  }
  const configIndent = indentOf(lines[configLine] ?? '')
  const childIndent = configIndent + 2
  // 内联 `config: {}` ⇒ 展开成块。
  if (/\{\s*\}/u.test(lines[configLine] ?? '')) {
    const next = [
      ...lines.slice(0, configLine),
      `${' '.repeat(configIndent)}config:`,
      `${' '.repeat(childIndent)}enableInstaller: ${value}`,
      ...lines.slice(configLine + 1),
    ]
    return next.join('\n')
  }
  for (let i = configLine + 1; i < span.end; i += 1) {
    const line = lines[i] ?? ''
    if (line.trim() === '') continue
    if (indentOf(line) <= configIndent) break
    if (!/^\s*enableInstaller:\s*/u.test(line)) continue
    const next = [...lines]
    next[i] = `${' '.repeat(indentOf(line))}enableInstaller: ${value}`
    return next.join('\n')
  }
  // 有 config 但没有该键：插在 config 行的下一行（同一缩进层级）。
  const next = [
    ...lines.slice(0, configLine + 1),
    `${' '.repeat(childIndent)}enableInstaller: ${value}`,
    ...lines.slice(configLine + 1),
  ]
  return next.join('\n')
}
