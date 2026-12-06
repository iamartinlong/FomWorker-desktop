/**
 * `office-console` 的 host 面（最小只读 L1 界面的数据通道）。
 *
 * 浏览器端（同目录 `client.js`）渲染一个 `main` 面板 + 侧栏入口；数据从这条**只读**路由取——
 * `GET /office/catalog` 返回 L0 默认能力目录（P0 的 `officeCatalog` 服务）。路由经内核
 * `ctx.webServer.register` 挂载（形状抄审批层回调路由），**不在 dsh 的 `/api` token 守卫内**
 * （与 `/office/approval/callback` 同理）；本路由只吐**非机密**的目录元数据，不含凭据。
 *
 * 为什么要 host 路由而不是把数据抄进 `client.js`：**单一真相源**——目录只在 `office-catalog/catalog.ts`
 * 一处；将来 L1 的安装/启停动作会走真正的 Remote，这条路由是「host→client 数据流」的第一步。
 *
 * `inject:['officeCatalog']` ⇒ 本插件依赖 P0 的目录服务；服务不在（没挂 `office-catalog`）就不装，
 * 界面也就没有数据来源（这是装配错误，不是放宽）。
 */

import type { Context } from '@deepseek-ai/cordis'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import z from '@deepseek-ai/schemastery'
import type { OfficeCatalog } from '../office-catalog/catalog.ts'
import type { OfficeAuthz } from '../office-authz/index.ts'
import { OFFICE_ROLES, type OfficeRole } from '../office-authz/roles.ts'
import { ACTIONS_ROUTE, createActionsHandler } from './actions-route.ts'
import { WRITE_ROUTE, createWriteFetch } from './console-actions.ts'
import { createCapabilityStore, createConsoleExecutor } from './executor.ts'
import { createApprovalStore, type ApprovalRecord } from './approvals.ts'
import { createPluginManagerInstaller, createConnectorInstaller, type PluginManagerLike } from './installer.ts'
import { CONNECTOR_ROUTE, createConnectorFetch } from './connector-routes.ts'
import { createConnectorService } from './connector-service.ts'
import { connectorDir, connectorsRoot, readConnectorConfig } from './connector-bundle.ts'
import { probeConnector } from './connector-probe.ts'
import { MANAGED_SKILLS_DIR, parseSkillFrontmatter, readManagedSkill, removeManagedSkill, skillBody, writeManagedSkill } from '../office-skills/managed.ts'
import { readDisabledSkills } from '../office-skills/disabled.ts'
import { EXPERT_PRESETS_DIR, listExpertDeltas, readExpertDelta, removeExpertDelta, writeExpertDelta } from '../office-experts/delta.ts'
import {
  TEAM_DIR,
  listTeamSpecs,
  readTeamSpec,
  removeTeamSpec,
  writeTeamSpec,
  type TeamSpec,
} from '../office-experts/team.ts'
import { consoleStateDir, readJsonFile, resolveDshHome, writeJsonFile } from './persist.ts'
import { readConnectorHealth, recordConnectorHealth } from './connector-health.ts'
import { createConsoleDiag } from './diag.ts'
import { ensureProfileNpmrc } from './profile-npmrc.ts'
import { readInstallerFlag, migrateInstallerFlag, upsertInstallerFlag } from './installer-setting.ts'
import { readProfilePatch, writeProfilePatch } from './profile-patch.ts'
import { STATE_ROUTE, createStateHandler } from './state-route.ts'

export * from './actions-route.ts'
export * from './console-actions.ts'
export * from './executor.ts'
export * from './approvals.ts'
export * from './installer.ts'
export * from './persist.ts'
export * from './state-route.ts'
export * from './portable.ts'

/** `webServer` 服务的最小面：只要 `register`，不依赖内核包的类型导出。 */
interface WebServerLike {
  register: (route: {
    kind: 'exact'
    path: string
    handler: (request: IncomingMessage, response: ServerResponse) => void | Promise<void>
  }) => () => void
}

/** `connection` 服务的最小面（认证 Fetch 路由）：只取 `fetch.register`，不依赖内核包类型导出。 */
interface ConnectionLike {
  fetch: {
    register: (route: {
      path: string
      methods: readonly string[]
      requestBody: 'buffered' | 'streaming'
      fetch: (request: Request) => Promise<Response>
    }) => () => Promise<void>
  }
}

/** 只读目录路由的路径。 */
export const CATALOG_ROUTE = '/office/catalog'

/**
 * 造只读目录路由的处理函数（与接线拆开，便于单测直接调，不必起 cordis/webServer）。
 * @param catalog - L0 默认能力目录服务。
 * @returns `IncomingMessage`/`ServerResponse` 处理函数：`GET` 返回 `{ version, entries }`，其余方法 405。
 */
export function createCatalogHandler(
  catalog: OfficeCatalog,
): (request: IncomingMessage, response: ServerResponse) => void {
  return (request, response) => {
    if (request.method !== 'GET') {
      response.writeHead(405, { 'content-type': 'application/json' })
      response.end(JSON.stringify({ code: 'method-not-allowed' }))
      return
    }
    response.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
    response.end(JSON.stringify({ version: catalog.version, entries: catalog.list() }))
  }
}

export const name = 'office-console'
export const inject = ['officeCatalog', 'officeAuthz']

/** 配置：**服务端**认定的操作者角色（不读客户端）+ 是否真接 pluginManager 安装。 */
export interface OfficeConsoleConfig {
  operatorRole: string
  /** 真装/卸载开关（默认 **开**：每次安装/卸载仍走审批；界面不再暴露此开关）。 */
  enableInstaller?: boolean
}
export const Config: z<OfficeConsoleConfig> = z.object({
  operatorRole: z.string().default('owner'),
  enableInstaller: z.boolean().default(true),
})

/**
 * 把只读路由（目录 + 动作决策 + 状态）挂到 `webServer`、写路由挂到认证的 `connection` 通道。
 * 服务不在（CLI 形态）就不挂——不影响产品其余部分。
 * @param ctx - 插件上下文。
 * @param config - 配置（`operatorRole`）。
 */
export function apply(ctx: Context, config: OfficeConsoleConfig): void {
  const operatorRole = config.operatorRole
  if (!(OFFICE_ROLES as readonly string[]).includes(operatorRole)) {
    throw new Error(`office-console: operatorRole 非法（须为 ${OFFICE_ROLES.join('/')}）：${operatorRole}`)
  }
  const catalog = ctx.get('officeCatalog')
  if (catalog === undefined) {
    throw new Error('office-console: officeCatalog 服务缺失（需与 office-catalog 一起挂）')
  }
  const authz = ctx.get('officeAuthz')
  if (authz === undefined) {
    throw new Error('office-console: officeAuthz 服务缺失（需与 office-authz 一起挂）')
  }
  // 能力启用态（种子＝目录 defaultEnabled，叠加已持久化的启用位）+ 审批（从磁盘恢复）→ 落 `$DSH_HOME`（跨重启）。
  const stateDir = consoleStateDir()
  const enabledPath = join(stateDir, 'console-enabled.json')
  const approvalsPath = join(stateDir, 'console-approvals.json')
  const savedEnabled = readJsonFile<Record<string, boolean>>(enabledPath) ?? {}
  const store = createCapabilityStore(
    catalog.list().map((entry) => ({ id: entry.id, enabled: savedEnabled[entry.id] ?? entry.defaultEnabled })),
    (states) => writeJsonFile(enabledPath, Object.fromEntries(states.map((state) => [state.id, state.enabled]))),
  )
  /**
   * 目录会在运行期变长（用户新建专家/技能）。每次读状态前补入新条目，
   * 否则新专家不进「已安装」、卡片也不显示已安装标签（真机实测）。
   */
  const syncCatalog = (): void => {
    store.sync(catalog.list().map((entry) => ({ id: entry.id, enabled: savedEnabled[entry.id] ?? entry.defaultEnabled })))
  }
  /** 用户 profile 的 patch 文件；CLI/无 profile 形态 ⇒ `undefined`。 */
  const profilePatchFile = (): string | undefined => {
    const profile = ctx.get('profileContext') as { dir?: string } | undefined
    return typeof profile?.dir === 'string' && profile.dir !== '' ? join(profile.dir, 'cordis.patch.yml') : undefined
  }
  /** 装卸开关在 patch 里的配置值（与运行值可能不同：改完需重启）。 */
  const installerConfigured = (): boolean => {
    const path = profilePatchFile()
    return path !== undefined && readInstallerFlag(readProfilePatch(path))
  }
  const approvals = createApprovalStore(undefined, {
    initial: readJsonFile<ApprovalRecord[]>(approvalsPath) ?? [],
    persist: (records) => writeJsonFile(approvalsPath, records),
  })
  // 延迟解析：`plugin-manager` 可能在 apply 之后才就绪。**绝不能在这里 throw**——
  // 旧实现在此抛错会让整个插件死掉（控制台全 404），连不开装卸的只读功能一起没了（踩坑 §2.34）。
  // 诊断落盘：真 web 进程里 logger.warn 不进 stdout/启动日志（见 `diag.ts` 头注）。
  const diag = createConsoleDiag()
  /** 本次运行是否真接安装口（默认开；旧 patch 迁移后在**同一次启动**即生效）。 */
  let installerActive = config.enableInstaller === true
  // 界面已移除装卸开关（默认开、每次安装/卸载仍走审批）。老 profile 里遗留的
  // `enableInstaller: false` 会让安装入口变成界面无法修复的死按钮 ⇒ 启动时迁移一次。
  // ⚠️ 不看 `config.enableInstaller`：那个值正是由这条 patch 合并出来的（false 会自我锁定）。
  {
    const path = profilePatchFile()
    if (path !== undefined) {
      try {
        const migrated = migrateInstallerFlag(readProfilePatch(path))
        if (migrated !== undefined) {
          writeProfilePatch(path, migrated)
          installerActive = true
          diag('migrated enableInstaller: false -> true')
        }
      } catch (error) {
        // 迁移失败不影响启动：保持原值，装卸入口走「暂不可用」兜底文案。
        diag(`migrate installer flag failed: ${String((error as Error)?.message ?? error)}`)
      }
    }
  }
  diag(`apply: enableInstaller=${installerActive}`)
  const resolvePluginManager = (): PluginManagerLike | undefined => {
    const pm = ctx.get('pluginManager') as PluginManagerLike | undefined
    // 只有开了装卸才记（B1 的关键事实；频次＝装配一次 + 每次装卸一次）。
    if (installerActive) diag(`resolve pluginManager=${pm === undefined ? 'missing' : 'present'}`)
    return pm
  }
  if (installerActive && resolvePluginManager() === undefined) {
    ctx.logger('office-console').warn(
      'enableInstaller 已开，但 pluginManager 当前不可用 ⇒ 装卸动作会报错；控制台其余功能照常（降级，不炸插件）',
    )
  }
  // 本地 MCP 连接器要 `pnpm add <目录>`；profile 自带 workspace 根，pnpm 默认拒绝 ⇒ 幂等补 .npmrc。
  if (installerActive) {
    const profile = ctx.get('profileContext') as { dir?: string } | undefined
    if (typeof profile?.dir === 'string' && profile.dir !== '') {
      try {
        ensureProfileNpmrc(profile.dir)
        diag(`profile npmrc ensured: ${profile.dir}`)
      } catch (error) {
        diag(`profile npmrc failed: ${String((error as Error)?.message ?? error)}`)
      }
    }
  }
  const installer = installerActive
    ? createPluginManagerInstaller(resolvePluginManager)
    : undefined
  /** 用户自建连接器的装卸口：与 `installer` 同一道闸、同一个 resolver（不发明第二个开关）。 */
  const connectorInstaller = installerActive
    ? createConnectorInstaller(resolvePluginManager)
    : undefined
  const executor = createConsoleExecutor({
    store,
    approvals,
    // 本地 MCP 连接器：安装传**目录**（pnpm add <dir>），删除传**包名**（pnpm remove @local/<slug>）。
    connectorSpec: (ref) => {
      const dir = connectorDir(connectorsRoot(), ref)
      return existsSync(join(dir, 'package.json'))
        ? { install: dir, remove: `@local/${ref}` }
        : { install: ref, remove: ref }
    },
    skills: {
      create: (spec) => {
        const path = writeManagedSkill(join(resolveDshHome(), 'office', MANAGED_SKILLS_DIR), spec)
        // 重新注册受管 provider ⇒ 失效内核技能收集缓存 ⇒ 新会话即时可见。
        ;(ctx.get('officeSkills') as { refresh: () => void } | undefined)?.refresh()
        return path
      },
      update: (spec) => {
        const path = writeManagedSkill(join(resolveDshHome(), 'office', MANAGED_SKILLS_DIR), spec)
        ;(ctx.get('officeSkills') as { refresh: () => void } | undefined)?.refresh()
        return path
      },
      remove: (slug) => {
        const removed = removeManagedSkill(join(resolveDshHome(), 'office', MANAGED_SKILLS_DIR), slug)
        ;(ctx.get('officeSkills') as { refresh: () => void } | undefined)?.refresh()
        return removed
      },
      read: (slug) => {
        const raw = readManagedSkill(join(resolveDshHome(), 'office', MANAGED_SKILLS_DIR), slug)
        if (raw === undefined) return undefined
        const front = parseSkillFrontmatter(raw)
        return { slug, name: front.name ?? slug, description: front.description ?? '', body: skillBody(raw) }
      },
      setEnabled: (name, enabled) => {
        const service = ctx.get('officeSkills') as { setEnabled?: (n: string, e: boolean) => void } | undefined
        service?.setEnabled?.(name, enabled)
      },
    },
    experts: {
      create: (spec) => {
        const service = ctx.get('officeExperts') as { create: (delta: unknown) => Promise<string> } | undefined
        return service !== undefined
          ? service.create(spec)
          : Promise.resolve(writeExpertDelta(join(resolveDshHome(), 'office', EXPERT_PRESETS_DIR), spec))
      },
      update: (spec) => {
        const service = ctx.get('officeExperts') as { update?: (delta: unknown) => Promise<string> } | undefined
        if (service?.update !== undefined) return service.update(spec)
        // 服务不在（CLI 形态）：只能落盘，**重新注册要重启**——与 create 的降级口径一致。
        return Promise.resolve(writeExpertDelta(join(resolveDshHome(), 'office', EXPERT_PRESETS_DIR), spec))
      },
      remove: (id) => {
        const service = ctx.get('officeExperts') as { remove: (id: string) => boolean } | undefined
        return service !== undefined
          ? service.remove(id)
          : removeExpertDelta(join(resolveDshHome(), 'office', EXPERT_PRESETS_DIR), id)
      },
      read: (id) => readExpertDelta(join(resolveDshHome(), 'office', EXPERT_PRESETS_DIR), id),
      usage: (slug) => {
        const dir = join(resolveDshHome(), 'office', EXPERT_PRESETS_DIR)
        const out: { id: string; name: string }[] = []
        for (const id of listExpertDeltas(dir)) {
          const delta = readExpertDelta(dir, id)
          if (delta?.skills?.includes(slug) === true) out.push({ id, name: delta.name })
        }
        return out
      },
    },
    teams: {
      create: (spec) => {
        const service = ctx.get('officeExperts') as { createTeam?: (team: TeamSpec) => Promise<string> } | undefined
        return service?.createTeam !== undefined
          ? service.createTeam(spec)
          : Promise.resolve(writeTeamSpec(join(resolveDshHome(), 'office', TEAM_DIR), spec))
      },
      update: (spec) => {
        const service = ctx.get('officeExperts') as { updateTeam?: (team: TeamSpec) => Promise<string> } | undefined
        if (service?.updateTeam !== undefined) return service.updateTeam(spec)
        // 服务不在（CLI 形态）：只能落盘，**重新注册要重启**。
        return Promise.resolve(writeTeamSpec(join(resolveDshHome(), 'office', TEAM_DIR), spec))
      },
      remove: (id) => {
        const service = ctx.get('officeExperts') as { removeTeam?: (id: string) => boolean } | undefined
        return service?.removeTeam !== undefined ? service.removeTeam(id) : removeTeamSpec(join(resolveDshHome(), 'office', TEAM_DIR), id)
      },
      read: (id) => readTeamSpec(join(resolveDshHome(), 'office', TEAM_DIR), id),
    },
    // 装卸开关：只改 profile patch 的一个键（owner 由 authz 的 `installer.set` 限定）。
    installerSetting: {
      set: (enabled: boolean): boolean => {
        const path = profilePatchFile()
        if (path === undefined) throw new Error('当前形态没有 profile patch，无法保存装卸开关')
        writeProfilePatch(path, upsertInstallerFlag(readProfilePatch(path), enabled))
        return enabled
      },
    },
    // 连接器探活：只对用户自建 MCP 型（`office/connectors/<slug>/config.json`）。
    connectorTest: async (slug: string) => {
      const spec = readConnectorConfig(connectorsRoot(), slug)
      if (spec === undefined) {
        return { ok: false, transport: 'unknown', error: '连接器不存在或不是 MCP 型（插件型连接器请用「配置」检查）', ms: 0 }
      }
      const result = await probeConnector(spec)
      // 落盘：卡片要能显示「上次通过/失败 + 时间」，不能只在当前页面里活着。
      try {
        recordConnectorHealth(consoleStateDir(), slug, {
          ok: result.ok === true,
          ...(Array.isArray(result.tools) ? { tools: result.tools.slice(0, 20) } : {}),
          ...(typeof result.error === 'string' && result.error !== '' ? { error: result.error } : {}),
          ms: typeof result.ms === 'number' ? result.ms : 0,
          at: new Date().toISOString(),
        })
      } catch {
        // 健康快照写失败不影响测活结果本身（下次还会再写）。
      }
      return result
    },
    ...(installer !== undefined ? { installer } : {}),
  })
  // `webServer` 在本插件的 apply 时刻还没有（实测），所以经 `ctx.inject` 等它就位再挂路由
  // （与内核 `ClientModuleRegistry` 的 `ctx.inject(['webServer'], …)` 同款）；CLI 形态下它的 fiber 一直不激活，就不挂。
  ctx.inject(['webServer'], (webCtx) => {
    webCtx.effect(() => {
      const server = webCtx.get('webServer') as WebServerLike | undefined
      if (server === undefined) return () => {}
      const unregisterCatalog = server.register({ kind: 'exact', path: CATALOG_ROUTE, handler: createCatalogHandler(catalog) })
      const unregisterActions = server.register({ kind: 'exact', path: ACTIONS_ROUTE, handler: createActionsHandler(authz) })
      const unregisterState = server.register({ kind: 'exact', path: STATE_ROUTE, handler: createStateHandler(
        store,
        operatorRole as OfficeRole,
        approvals,
        installer !== undefined,
        syncCatalog,
        () => {
          const configured = installerConfigured()
          return { configured, restartRequired: configured !== installerActive }
        },
        () => listTeamSpecs(join(resolveDshHome(), 'office', TEAM_DIR)),
        () => readConnectorHealth(consoleStateDir()),
        () => readDisabledSkills(join(resolveDshHome(), 'office')),
      ) })
      return () => {
        unregisterState()
        unregisterActions()
        unregisterCatalog()
      }
    }, 'office-console: 只读路由（目录 + 动作决策 + 状态）')
  })
  // 写操作走**认证的共享 `/api` Fetch 路由**（`connection.fetch.register`），**不**用无鉴权的 `webServer` 路由。
  // CLI/无 connection 形态下不注册（没有认证就没有写入口）。
  ctx.inject(['connection'], (connCtx) => {
    connCtx.effect(() => {
      const conn = connCtx.get('connection') as ConnectionLike | undefined
      if (conn === undefined) return () => {}
      const dispose = conn.fetch.register({
        path: WRITE_ROUTE,
        methods: ['POST'],
        requestBody: 'buffered',
        fetch: createWriteFetch(authz, executor, operatorRole as OfficeRole, approvals),
      })
      // ── 用户自建连接器（T5a）：创建 / 删除 / 读配置 ──────────────────────────
      // 与 WRITE_ROUTE 同级（认证 `/api`），但**不并进 console action**：配置不是「动作」，
      // 且它要返回表单 schema（详案 §3.3 明确建议独立端点）。
      // 装卸口与既有的 `enableInstaller` 同一道闸（installer 缺省 ⇒ dry-run）。
      const connectors = createConnectorService(
        connectorInstaller !== undefined ? { installer: connectorInstaller } : {},
      )
      const disposeConnectors = conn.fetch.register({
        path: CONNECTOR_ROUTE,
        methods: ['GET', 'POST'],
        requestBody: 'buffered',
        fetch: createConnectorFetch(authz, operatorRole as OfficeRole, connectors),
      })
      return () => {
        void disposeConnectors()
        void dispose()
      }
    }, 'office-console: 写端点（认证 Fetch 路由）+ 用户自建连接器')
  })
}

export default { name, inject, Config, apply }
