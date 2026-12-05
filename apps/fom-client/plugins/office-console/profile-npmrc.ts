/**
 * profile 的 pnpm 放行：允许把本地连接器目录加到 workspace root。
 *
 * 桌面 profile 自带 `pnpm-workspace.yaml`（`packages: ['.']`），pnpm 默认拒绝
 * `pnpm add <目录>`（`ERR_PNPM_ADDING_TO_ROOT`），而内核 `pluginManager.installBundle`
 * 直接跑 `pnpm add <spec>`、**不加 `-w`** ⇒ 本地 MCP 连接器装不上。
 *
 * 由产品在 `enableInstaller` 打开时幂等补一行 `ignore-workspace-root-check=true`。
 */

import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

/** pnpm 配置项（也是用户看到的那条报错给的解法）。 */
export const IGNORE_ROOT_CHECK = 'ignore-workspace-root-check=true'

/**
 * 确保 profile 目录的 `.npmrc` 含放行项；已有则不动，其余内容原样保留。
 * @param profileDir - profile 根（`profileContext.dir`）。
 */
export function ensureProfileNpmrc(profileDir: string): void {
  const path = join(profileDir, '.npmrc')
  const existing = existsSync(path) ? readFileSync(path, 'utf8') : ''
  if (existing.split(/\r?\n/u).some((line) => line.trim() === IGNORE_ROOT_CHECK)) return
  const next = existing === '' ? `${IGNORE_ROOT_CHECK}\n` : `${existing.replace(/\n*$/u, '\n')}${IGNORE_ROOT_CHECK}\n`
  writeFileSync(path, next)
}
