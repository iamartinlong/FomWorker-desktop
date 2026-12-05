/**
 * `office-console` 的**落盘诊断**。
 *
 * 为什么需要：真 `web` 进程里 `ctx.logger.warn` **既不落到 stdout，也不落到启动日志**
 * （`office-approval` 第 8 步实测；踩坑 §2.34 的「零日志」就是这么来的）。
 * `enableInstaller` / `pluginManager` 的就绪时序是 B1 的关键事实，必须让现场查得清。
 *
 * 只记**装配与装卸**这类低频事实，不记每次请求；写失败不影响主流程。
 */

import { appendFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { resolveDshHome } from './persist.ts'

/** 诊断日志函数。 */
export interface ConsoleDiag {
  (message: string): void
}

/**
 * 造诊断日志函数（同时写 stderr 与 `$DSH_HOME/logs/office-console.log`）。
 * @param home - Harness home，缺省 `$DSH_HOME`。
 * @returns 写一行诊断的函数。
 */
export function createConsoleDiag(home: string = resolveDshHome()): ConsoleDiag {
  return (message: string): void => {
    const line = `[office-console] ${new Date().toISOString()} ${message}\n`
    process.stderr.write(line)
    try {
      const dir = join(home, 'logs')
      mkdirSync(dir, { recursive: true })
      appendFileSync(join(dir, 'office-console.log'), line)
    } catch {
      // 落盘失败不影响主流程（stderr 那一份已经写了）。
    }
  }
}
