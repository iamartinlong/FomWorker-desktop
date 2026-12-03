/**
 * 把内核 **`ctx.pluginManager`** 适配成控制台的 `InstallerPort`（M2/D）。
 *
 * ⚠️ **装插件＝进程内、工作区沙箱外执行**（`安全与数据治理设计` S5）⇒ 真装**必须显式开启**
 * （`office-console` 的 `Config.enableInstaller`，默认 `false`）。未开启时 executor 无 installer ⇒ `dry-run`（不真装）。
 *
 * 用**结构化**类型（只取 `installBundle`/`removeBundle`），不依赖内核包类型导出（junction 里没有 plugin-manager）。
 */

import type { InstallerPort } from './executor.ts'
import type { ConnectorInstaller } from './connector-service.ts'

/** `pluginManager` 服务的最小面。 */
export interface PluginManagerLike {
  installBundle(spec: string, options?: unknown): Promise<unknown>
  removeBundle(spec: string, options?: unknown): Promise<unknown>
}

/**
 * 延迟取 `pluginManager`。
 *
 * ⚠️ **不要在建插件时就把服务抓到手里**（2026-11-30 修）：`plugin-manager` 可能在本插件
 * `apply()` 之后才就绪，此时 `ctx.get('pluginManager')` 是 `undefined`。旧实现在这里 `throw`
 * ⇒ **整个 office-console 死掉**、控制台全 404（连 `enableInstaller: false` 的只读功能也没了）。
 * 现在改成「动作发生时再取」：服务没就绪 ⇒ 该次装卸报错，插件与其它功能照常活着。
 */
export type PluginManagerResolver = () => PluginManagerLike | undefined

/** 取服务；没就绪时给**可读的**错误（不抛在建插件时）。 */
function requirePluginManager(resolve: PluginManagerResolver): PluginManagerLike {
  const pm = resolve()
  if (pm === undefined) {
    throw new Error('office-console: pluginManager 服务不可用（装卸已降级；控制台其余功能不受影响）')
  }
  return pm
}

/**
 * 造 pluginManager 安装口。
 * @param resolve - 取 `pluginManager` 的函数（动作发生时调用）。
 * @returns `InstallerPort`。
 */
export function createPluginManagerInstaller(resolve: PluginManagerResolver): InstallerPort {
  return {
    install: async (spec) => requirePluginManager(resolve).installBundle(spec),
    remove: async (spec) => requirePluginManager(resolve).removeBundle(spec),
  }
}

/**
 * 造**用户自建连接器**的装卸口（T5a）——与 `createPluginManagerInstaller` 同一个 `pm`、
 * 同一道 `enableInstaller` 闸，**不发明第二个开关**。
 *
 * 与上面那件的差别只在签名语义：连接器装卸传的是**包名**（`@local/<slug>`），
 * 而 `InstallerPort` 那对传的是 spec 串。内核侧 `installBundle(spec)` / `removeBundle(name)`
 * 自己会 `loadOverlayPatches` + `selectBundle` + `publishAndReload`（详案 §6.2）。
 * @param resolve - 取 `pluginManager` 的函数（动作发生时调用）。
 * @returns `ConnectorInstaller`。
 */
export function createConnectorInstaller(resolve: PluginManagerResolver): ConnectorInstaller {
  return {
    installBundle: async (spec) => requirePluginManager(resolve).installBundle(spec),
    removeBundle: async (name) => requirePluginManager(resolve).removeBundle(name),
  }
}
