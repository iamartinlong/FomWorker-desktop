/**
 * **技能启用/停用**的落盘清单：`$DSH_HOME/office/skills-disabled.json`（字符串数组）。
 *
 * 停用 ≠ 删除：文件留在磁盘上，可随时重新启用；停用期间 provider 不列它
 * ⇒ 模型/斜杠菜单/专家都看不到（专家勾了也拿不到）。
 *
 * 纯函数 + 文件读写，无内核依赖。
 */

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

/** 清单文件名（在 `$DSH_HOME/office/` 下）。 */
export const DISABLED_SKILLS_FILE = 'skills-disabled.json'

/**
 * 读停用清单（坏文件 ⇒ 空数组；去重、只留非空字符串）。
 * @param dir - `$DSH_HOME/office`。
 * @returns 停用的技能名。
 */
export function readDisabledSkills(dir: string): string[] {
  try {
    const raw = JSON.parse(readFileSync(join(dir, DISABLED_SKILLS_FILE), 'utf8')) as unknown
    if (!Array.isArray(raw)) return []
    const names = raw.filter((item): item is string => typeof item === 'string' && item.trim() !== '')
    return [...new Set(names)]
  } catch {
    return []
  }
}

/**
 * 写停用清单（排序、去重后落盘）。
 * @param dir - `$DSH_HOME/office`。
 * @param names - 停用的技能名。
 * @returns 写入后的清单。
 */
export function writeDisabledSkills(dir: string, names: readonly string[]): string[] {
  const clean = [...new Set(names.filter((name) => name.trim() !== ''))].sort()
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, DISABLED_SKILLS_FILE), `${JSON.stringify(clean, undefined, 2)}\n`)
  return clean
}
