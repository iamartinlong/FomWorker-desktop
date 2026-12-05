/**
 * 控制台**真实执行体**（M2/D）：把写端点从「回显桩」换成**有状态**的实现。
 *
 * - `capability.toggle`：翻转 `CapabilityStore` 里的启用位（真实状态改变，可由 `state-route` 读回）。
 * - `bundle.install`/`bundle.remove`：**委托**给注入的 `InstallerPort`（内核 `pluginManager` 的适配口）；
 *   未注入则**不真装**，返回 `{ dryRun: true }`（安全默认——装插件＝root 等价，须显式接线 + 审批）。
 * - `config.edit`/`skill.create`：登记接受（真实写入留后续）。
 *
 * 依据：`docs/02-设计/控制台写操作权限设计v0.1.md`、`M2控制面前端扩展方案v0.1.md`（对象级安装缺口）。
 */

import type { OfficeAction } from '../office-authz/roles.ts'
import { isValidSkillSlug } from '../office-skills/managed.ts'
import { isValidExpertId } from '../office-experts/delta.ts'
import { parseTeamSpec, type TeamSpec } from '../office-experts/team.ts'
import type { ApprovalStore } from './approvals.ts'
import type { ConsoleActionExecutor } from './console-actions.ts'
import { exportExpert, exportSkill, exportTeam, parsePortableExpert, parsePortableSkill, parsePortableTeam } from './portable.ts'

/** 一个能力的启用态。 */
export interface CapabilityState {
  readonly id: string
  enabled: boolean
}

/**
 * **输入类**错误（调用方载荷不对：缺字段 / 非法值 / 目标不存在）。
 * 写路由据此映射 **400**（而非 500）——见 `console-actions.ts`。
 * 判别**看 `code`，不看 `instanceof`**（对齐内核跨副本教义）。
 */
export class OfficeInputError extends Error {
  readonly code = 'invalid-input'
  constructor(message: string) {
    super(message)
    this.name = 'OfficeInputError'
  }
}

/** 能力启用态存储（进程内；跨重启持久化留后续）。 */
export interface CapabilityStore {
  list(): CapabilityState[]
  get(id: string): CapabilityState | undefined
  setEnabled(id: string, enabled: boolean): CapabilityState | undefined
  /**
   * 补入**运行期新出现**的条目（用户新建专家/技能/连接器后目录会多一条）。
   * 已有 id 保持原启用位，只追加缺失项。
   * @param seed - 目录当前全量（id + 默认启用位）。
   */
  sync(seed: readonly { id: string; enabled: boolean }[]): void
}

/**
 * 用种子造能力存储（可选**持久化回调**：每次 `setEnabled` 后整份回写，供跨重启）。
 * @param seed - 初始条目（通常来自 `officeCatalog` 的 `{id, defaultEnabled}`，叠加已持久化的启用位）。
 * @param persist - 状态变更回调（缺省不持久化）。
 * @returns 存储。
 */
export function createCapabilityStore(
  seed: readonly { id: string; enabled: boolean }[],
  persist?: (states: readonly CapabilityState[]) => void,
): CapabilityStore {
  const map = new Map<string, CapabilityState>(seed.map((entry) => [entry.id, { id: entry.id, enabled: entry.enabled }]))
  const notify = (): void => { persist?.([...map.values()].map((state) => ({ ...state }))) }
  return {
    list: () => [...map.values()].map((state) => ({ ...state })),
    get: (id) => { const state = map.get(id); return state === undefined ? undefined : { ...state } },
    setEnabled: (id, enabled) => {
      const state = map.get(id)
      if (state === undefined) return undefined
      state.enabled = enabled
      notify()
      return { ...state }
    },
    sync: (seed) => {
      let added = false
      for (const entry of seed) {
        if (map.has(entry.id)) continue
        map.set(entry.id, { id: entry.id, enabled: entry.enabled })
        added = true
      }
      if (added) notify()
    },
  }
}

/** 安装口（内核 `pluginManager` 的适配面；装插件＝root 等价，须显式注入 + 走审批）。 */
export interface InstallerPort {
  install(spec: string): Promise<unknown>
  remove(spec: string): Promise<unknown>
}

/** 技能口（受管技能根的写/删/读；C3 + C4e 导出）。 */
export interface SkillPort {
  /** 写一个受管技能，返回 SKILL.md 路径。 */
  create(spec: { slug: string; name: string; description: string; body: string }): string
  /** 改一个**已存在**受管技能（覆盖全文），返回 SKILL.md 路径；不存在时抛错。 */
  update(spec: { slug: string; name: string; description: string; body: string }): string
  /** 删一个受管技能。 */
  remove(slug: string): boolean
  /** 读一个受管技能（导出用）；不存在 → `undefined`。 */
  read(slug: string): { slug: string; name: string; description: string; body: string } | undefined
  /** 启用/停用（写清单 + 刷新技能注册表）；缺省 ⇒ dry-run。 */
  setEnabled?(name: string, enabled: boolean): void
}

/** 专家 delta 的写入口最小面（C4c）。 */
export interface ExpertSpec {
  readonly id: string
  readonly name: string
  readonly description: string
  readonly persona: { prefix?: string; suffix?: string }
  readonly tools: { enable?: string[]; disable?: string[] }
  readonly skills?: string[]
  readonly examples?: string[]
}

/** 专家口（受管专家 delta 的写/删/读；写含**立即注册**；C4c + C4e 导出）。 */
export interface ExpertPort {
  create(spec: ExpertSpec): Promise<string>
  /** 改已有专家（注销旧 preset → 写 → 重新注册）；不存在时抛错。 */
  update(spec: ExpertSpec): Promise<string>
  remove(id: string): boolean
  /** 读一个专家 delta（导出用）；不存在 → `undefined`。 */
  read(id: string): ExpertSpec | undefined
  /** 哪些专家引用了该技能（删前提示用）；缺省 ⇒ 视为无引用。 */
  usage?(slug: string): readonly { readonly id: string; readonly name: string }[]
}

/** 专家团口（团队定义写/删/读；写含**注册团长 preset**）。 */
export interface TeamPort {
  create(spec: TeamSpec): Promise<string>
  update(spec: TeamSpec): Promise<string>
  remove(id: string): boolean
  read(id: string): TeamSpec | undefined
}

/** 执行体依赖。 */
export interface ExecutorDeps {
  readonly store: CapabilityStore
  /** 未注入则 install/remove 走 dry-run（不真装）。 */
  readonly installer?: InstallerPort
  /**
   * 把目录条目的 `ref` 映射成内核装卸参数。
   *
   * 用户自建 MCP 连接器是**本地目录**：安装要目录路径（`pnpm add <dir>`），
   * 删除要包名 `@local/<slug>`（`pnpm remove <name>`）。未注入 ⇒ 原样透传。
   */
  readonly connectorSpec?: (ref: string) => { readonly install: string; readonly remove: string }
  /** 未注入则 skill.create/remove 走 dry-run（不真写）。 */
  readonly skills?: SkillPort
  /** 未注入则 expert.create/remove 走 dry-run（不真写）。 */
  readonly experts?: ExpertPort
  /** 未注入则 team.create/update/remove 走 dry-run（不真写）。 */
  readonly teams?: TeamPort
  /** 审批存储（`approval.decide` 用；未注入则 `approval.decide` 不可用）。 */
  readonly approvals?: ApprovalStore
  /** 装卸开关写口（写 profile patch 的 `enableInstaller`）；未注入 ⇒ dry-run。 */
  readonly installerSetting?: { set(enabled: boolean): boolean }
  /** 连接器探活（MCP initialize/tools/list）；未注入 ⇒ dry-run。 */
  readonly connectorTest?: (slug: string) => Promise<unknown>
}

function record(payload: unknown): Record<string, unknown> {
  return typeof payload === 'object' && payload !== null ? (payload as Record<string, unknown>) : {}
}

/**
 * 造真实执行体。
 * @param deps - 存储与可选安装口。
 * @returns `ConsoleActionExecutor`。
 */
export function createConsoleExecutor(deps: ExecutorDeps): ConsoleActionExecutor {
  return async (action: OfficeAction, payload: unknown): Promise<unknown> => {
    const p = record(payload)
    switch (action) {
      case 'capability.toggle': {
        const id = p.id
        const on = p.on
        if (typeof id !== 'string' || typeof on !== 'boolean') throw new OfficeInputError('capability.toggle 需要 { id, on }')
        const next = deps.store.setEnabled(id, on)
        if (next === undefined) throw new OfficeInputError(`未知能力：${id}`)
        return { capability: next }
      }
      case 'bundle.install':
      case 'bundle.remove': {
        const spec = p.spec
        if (typeof spec !== 'string' || spec === '') throw new OfficeInputError(`${action} 需要 { spec }`)
        if (deps.installer === undefined) return { dryRun: true, action, spec }
        const result = action === 'bundle.install' ? await deps.installer.install(spec) : await deps.installer.remove(spec)
        return { result }
      }
      case 'connector.install':
      case 'connector.remove': {
        // 连接器＝一类可装/卸的资源：装/卸走 installer（MCP 配置型 bundle / 自研渠道），并翻转启用位。
        const id = p.id
        const ref = p.ref
        if (typeof id !== 'string' || id === '') throw new OfficeInputError(`${action} 需要 { id }`)
        if (typeof ref !== 'string' || ref === '') throw new OfficeInputError(`${action} 需要 { ref }`)
        const install = action === 'connector.install'
        if (deps.installer === undefined) return { dryRun: true, action, id, ref }
        const spec = deps.connectorSpec?.(ref) ?? { install: ref, remove: ref }
        const result = install ? await deps.installer.install(spec.install) : await deps.installer.remove(spec.remove)
        const capability = deps.store.setEnabled(id, install)
        return { connector: capability ?? { id, enabled: install }, result }
      }
      case 'config.edit':
        return { accepted: true, action, payload: p }
      case 'skill.create':
      case 'skill.update': {
        const slug = p.slug
        const name = p.name
        const body = p.body
        if (typeof slug !== 'string' || slug === '') throw new OfficeInputError(`${action} 需要 { slug }`)
        if (typeof name !== 'string' || name === '') throw new OfficeInputError(`${action} 需要 { name }`)
        if (typeof body !== 'string' || body === '') throw new OfficeInputError(`${action} 需要 { body }`)
        // slug 作目录名：非法在**输入边界**拒（否则深层 `writeManagedSkill` 抛普通 Error ⇒ 500）。
        if (!isValidSkillSlug(slug)) throw new OfficeInputError(`非法技能 slug：${slug}`)
        if (deps.skills === undefined) return { dryRun: true, action, slug }
        const spec = { slug, name, description: typeof p.description === 'string' ? p.description : '', body }
        // 更新只允许改**已存在**的技能：不存在按输入错误抛，别静默新建。
        if (action === 'skill.update') {
          if (deps.skills.read(slug) === undefined) throw new OfficeInputError(`技能不存在：${slug}`)
          return { skill: { slug, path: deps.skills.update(spec) } }
        }
        return { skill: { slug, path: deps.skills.create(spec) } }
      }
      case 'skill.setEnabled': {
        const name = p.name
        const enabled = p.enabled
        if (typeof name !== 'string' || name === '') throw new OfficeInputError('skill.setEnabled 需要 { name }')
        if (typeof enabled !== 'boolean') throw new OfficeInputError('skill.setEnabled 需要 { enabled: boolean }')
        if (deps.skills?.setEnabled === undefined) return { dryRun: true, action, name, enabled }
        deps.skills.setEnabled(name, enabled)
        return { skill: { name, enabled } }
      }
      case 'skill.usage': {
        const slug = p.slug
        if (typeof slug !== 'string' || slug === '') throw new OfficeInputError('skill.usage 需要 { slug }')
        if (deps.experts === undefined) return { dryRun: true, action, slug }
        return { skill: { slug, experts: deps.experts.usage?.(slug) ?? [] } }
      }
      case 'skill.remove': {
        const slug = p.slug
        if (typeof slug !== 'string' || slug === '') throw new OfficeInputError('skill.remove 需要 { slug }')
        if (deps.skills === undefined) return { dryRun: true, action, slug }
        return { skill: { slug, removed: deps.skills.remove(slug) } }
      }
      case 'skill.export': {
        const slug = p.slug
        if (typeof slug !== 'string' || slug === '') throw new OfficeInputError('skill.export 需要 { slug }')
        if (deps.skills === undefined) return { dryRun: true, action, slug }
        const spec = deps.skills.read(slug)
        if (spec === undefined) throw new OfficeInputError(`技能不存在：${slug}`)
        return { bundle: exportSkill(spec) }
      }
      case 'skill.import': {
        const { skill, problems } = parsePortableSkill(p.bundle)
        if (skill === undefined) throw new OfficeInputError(`技能包非法：${problems.join('；')}`)
        if (deps.skills === undefined) return { dryRun: true, action, slug: skill.slug }
        const path = deps.skills.create(skill)
        return { skill: { slug: skill.slug, path } }
      }
      case 'expert.create': {
        const id = p.id
        const name = p.name
        if (typeof id !== 'string' || id === '') throw new OfficeInputError('expert.create 需要 { id }')
        if (typeof name !== 'string' || name === '') throw new OfficeInputError('expert.create 需要 { name }')
        // id 作 preset id 与文件名：非法在**输入边界**拒。
        if (!isValidExpertId(id)) throw new OfficeInputError(`非法专家 id：${id}`)
        if (deps.experts === undefined) return { dryRun: true, action, id }
        const record = (key: string): Record<string, unknown> =>
          typeof p[key] === 'object' && p[key] !== null ? (p[key] as Record<string, unknown>) : {}
        const path = await deps.experts.create({
          id,
          name,
          description: typeof p.description === 'string' ? p.description : '',
          persona: record('persona') as { prefix?: string; suffix?: string },
          tools: record('tools') as { enable?: string[]; disable?: string[] },
          ...(Array.isArray(p.skills) ? { skills: p.skills.filter((s): s is string => typeof s === 'string') } : {}),
          ...(Array.isArray(p.examples) ? { examples: p.examples.filter((s): s is string => typeof s === 'string') } : {}),
        })
        return { expert: { id, path } }
      }
      case 'expert.update': {
        const id = p.id
        const name = p.name
        if (typeof id !== 'string' || id === '') throw new OfficeInputError('expert.update 需要 { id }')
        if (typeof name !== 'string' || name === '') throw new OfficeInputError('expert.update 需要 { name }')
        if (!isValidExpertId(id)) throw new OfficeInputError(`非法专家 id：${id}`)
        if (deps.experts === undefined) return { dryRun: true, action, id }
        if (deps.experts.read(id) === undefined) throw new OfficeInputError(`专家不存在：${id}`)
        const record = (key: string): Record<string, unknown> =>
          typeof p[key] === 'object' && p[key] !== null ? (p[key] as Record<string, unknown>) : {}
        const path = await deps.experts.update({
          id,
          name,
          description: typeof p.description === 'string' ? p.description : '',
          persona: record('persona') as { prefix?: string; suffix?: string },
          tools: record('tools') as { enable?: string[]; disable?: string[] },
          ...(Array.isArray(p.skills) ? { skills: p.skills.filter((s): s is string => typeof s === 'string') } : {}),
          ...(Array.isArray(p.examples) ? { examples: p.examples.filter((s): s is string => typeof s === 'string') } : {}),
        })
        return { expert: { id, path } }
      }
      case 'expert.remove': {
        const id = p.id
        if (typeof id !== 'string' || id === '') throw new OfficeInputError('expert.remove 需要 { id }')
        if (deps.experts === undefined) return { dryRun: true, action, id }
        return { expert: { id, removed: deps.experts.remove(id) } }
      }
      case 'expert.export': {
        const id = p.id
        if (typeof id !== 'string' || id === '') throw new OfficeInputError('expert.export 需要 { id }')
        if (deps.experts === undefined) return { dryRun: true, action, id }
        const spec = deps.experts.read(id)
        if (spec === undefined) throw new OfficeInputError(`专家不存在：${id}`)
        return { bundle: exportExpert(spec) }
      }
      case 'expert.import': {
        const { expert, problems } = parsePortableExpert(p.bundle)
        if (expert === undefined) throw new OfficeInputError(`专家包非法：${problems.join('；')}`)
        if (deps.experts === undefined) return { dryRun: true, action, id: expert.id }
        const path = await deps.experts.create(expert)
        return { expert: { id: expert.id, path } }
      }
      case 'team.create':
      case 'team.update': {
        const { team, problems } = parseTeamSpec({
          id: p.id,
          name: p.name,
          description: p.description,
          lead: p.lead,
          roles: p.roles,
          strategy: p.strategy,
        })
        if (team === undefined) throw new OfficeInputError(`专家团定义非法：${problems.join('；')}`)
        const creating = action === 'team.create'
        if (deps.teams === undefined) return { dryRun: true, action, id: team.id }
        if (!creating && deps.teams.read(team.id) === undefined) throw new OfficeInputError(`专家团不存在：${team.id}`)
        const path = creating ? await deps.teams.create(team) : await deps.teams.update(team)
        return { team: { id: team.id, path } }
      }
      case 'team.remove': {
        const id = p.id
        if (typeof id !== 'string' || id === '') throw new OfficeInputError('team.remove 需要 { id }')
        if (deps.teams === undefined) return { dryRun: true, action, id }
        return { team: { id, removed: deps.teams.remove(id) } }
      }
      case 'team.export': {
        const id = p.id
        if (typeof id !== 'string' || id === '') throw new OfficeInputError('team.export 需要 { id }')
        if (deps.teams === undefined) return { dryRun: true, action, id }
        const team = deps.teams.read(id)
        if (team === undefined) throw new OfficeInputError(`专家团不存在：${id}`)
        return { bundle: exportTeam(team) }
      }
      case 'team.import': {
        const { team, problems } = parsePortableTeam(p.bundle)
        if (team === undefined) throw new OfficeInputError(`专家团包非法：${problems.join('；')}`)
        if (deps.teams === undefined) return { dryRun: true, action, id: team.id }
        // 导入＝覆盖同 id（与专家导入同口径）；不存在则创建。
        const path = deps.teams.read(team.id) === undefined
          ? await deps.teams.create(team)
          : await deps.teams.update(team)
        return { team: { id: team.id, path } }
      }
      case 'connector.test': {
        const slug = p.slug
        if (typeof slug !== 'string' || slug === '') throw new OfficeInputError('connector.test 需要 { slug }')
        if (deps.connectorTest === undefined) return { dryRun: true, action, slug }
        return { connector: await deps.connectorTest(slug) }
      }
      case 'installer.set': {        const enabled = p.enabled
        if (typeof enabled !== 'boolean') throw new OfficeInputError('installer.set 需要 { enabled: boolean }')
        if (deps.installerSetting === undefined) return { dryRun: true, action, enabled }
        return { installer: { enabled: deps.installerSetting.set(enabled) } }
      }
      case 'approval.decide': {
        const id = p.id
        const decision = p.decision
        if (typeof id !== 'string' || (decision !== 'grant' && decision !== 'reject')) {
          throw new OfficeInputError('approval.decide 需要 { id, decision: grant|reject }')
        }
        if (deps.approvals === undefined) throw new Error('approval.decide 不可用：未注入审批存储')
        const record = decision === 'grant' ? deps.approvals.grant(id) : deps.approvals.reject(id)
        if (record === undefined) throw new OfficeInputError(`审批不可裁决（不存在或非 pending）：${id}`)
        return { approval: record }
      }
      default:
        throw new OfficeInputError(`未处理的动作：${String(action)}`)
    }
  }
}
