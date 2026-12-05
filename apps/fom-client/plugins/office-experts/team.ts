/**
 * **专家团**（H1）：团长 + 若干角色的协作单元。
 *
 * 内核的 `subagent` 只能给子代理传 `prompt`（+ 可选模型），**不能**为子代理选 preset ⇒
 * 角色差异只能落在**派发提示词**上；团长的「团队说明」拼进团长 preset 的 persona 后缀。
 *
 * 存储：`$DSH_HOME/office/teams/<id>.json`（纯数据，与专家 delta 同规则 id）。
 * 团长 preset = 基座 ⊕ 团长专家 delta（可选）⊕ 团队说明；`id` 就是团队 id。
 * 因此**团队 id 不能与专家 id 重名**（注册表里是同一个命名空间）。
 */

import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { PresetInputError, isValidExpertId, type ExpertDelta } from './delta.ts'

/** 团队目录名（相对 `$DSH_HOME/office/`）。 */
export const TEAM_DIR = 'teams'

/** 一个角色的定义（只影响派发提示词，不改子代理的工具/技能）。 */
export interface TeamRole {
  readonly name: string
  /** 职责与输出要求（拼进派发提示词）。 */
  readonly persona?: string
  /** 可选模型（`provider/model`，由内核 `list_subagent_models` 校验）；缺省继承父会话。 */
  readonly model?: string
}

/** 派发策略。 */
export type TeamStrategy = 'parallel' | 'sequential'

/**
 * **输入类**错误（团队 id 冲突 / 目标不存在）：`code` 与 `office-console` 的 400 映射同口径
 * （判别看 `code`，不看 `instanceof`）。
 */
export class TeamInputError extends PresetInputError {
  constructor(message: string) {
    super(message)
    this.name = 'TeamInputError'
  }
}

/**
 * 团队 id 的冲突说明（`undefined` ＝ 可用）。
 *
 * 团队与专家**共用 preset 命名空间**（团队 id 就是团长 preset id），同名会互相顶掉。
 * @param id - 候选团队 id。
 * @param state - 现有同名文件。
 * @returns 给用户看的一句话；不冲突时 `undefined`。
 */
export function teamIdProblem(id: string, state: { teamExists: boolean; expertExists: boolean }): string | undefined {
  if (state.expertExists) return `「${id}」已被专家使用：专家与团队共用 preset 命名空间，请换一个标识`
  if (state.teamExists) return `专家团「${id}」已存在：要改请用编辑（导入会覆盖）`
  return undefined
}

/** 一个专家团。 */
export interface TeamSpec {
  readonly id: string
  readonly name: string
  readonly description: string
  /** 团长基座：已有本地专家 id（缺省＝纯基座 + 团队说明）。 */
  readonly lead?: string
  readonly roles: readonly TeamRole[]
  readonly strategy: TeamStrategy
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return typeof value === 'object' && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>) : undefined
}

/**
 * 解析一个团队定义（宽松：坏 id / 缺名 / 无角色报问题并丢弃）。
 * @param value - 原始 JSON。
 * @returns 团队（合法时）与问题清单。
 */
export function parseTeamSpec(value: unknown): { team?: TeamSpec; problems: string[] } {
  const problems: string[] = []
  const r = asRecord(value)
  if (r === undefined) return { problems: ['团队不是对象'] }
  const id = typeof r.id === 'string' ? r.id : ''
  const name = typeof r.name === 'string' ? r.name : ''
  if (!isValidExpertId(id)) problems.push(`id 非法：${JSON.stringify(r.id)}`)
  if (name === '') problems.push('缺 name')
  const rawRoles = Array.isArray(r.roles) ? r.roles : []
  const roles: TeamRole[] = []
  for (const item of rawRoles) {
    const role = asRecord(item)
    if (role === undefined) continue
    const roleName = typeof role.name === 'string' ? role.name.trim() : ''
    if (roleName === '') continue
    roles.push({
      name: roleName,
      ...(typeof role.persona === 'string' && role.persona !== '' ? { persona: role.persona } : {}),
      ...(typeof role.model === 'string' && role.model !== '' ? { model: role.model } : {}),
    })
  }
  if (roles.length === 0) problems.push('至少需要一个角色')
  if (roles.length > 8) problems.push('角色最多 8 个')
  if (problems.length > 0) return { problems }
  const lead = typeof r.lead === 'string' && r.lead !== '' ? r.lead : undefined
  if (lead !== undefined && !isValidExpertId(lead)) problems.push(`lead 非法：${lead}`)
  if (problems.length > 0) return { problems }
  return {
    problems,
    team: {
      id,
      name,
      description: typeof r.description === 'string' ? r.description : '',
      ...(lead === undefined ? {} : { lead }),
      roles,
      strategy: r.strategy === 'sequential' ? 'sequential' : 'parallel',
    },
  }
}

/** 列团队文件 id（升序）。 */
export function listTeamIds(dir: string): string[] {
  try {
    return readdirSync(dir, { withFileTypes: true })
      .filter((entry) => entry.isFile() && entry.name.endsWith('.json'))
      .map((entry) => entry.name.slice(0, -'.json'.length))
      .filter(isValidExpertId)
      .sort()
  } catch {
    return []
  }
}

/** 读一个团队（不存在/坏 JSON → `undefined`）。 */
export function readTeamSpec(dir: string, id: string): TeamSpec | undefined {
  try {
    return parseTeamSpec(JSON.parse(readFileSync(join(dir, `${id}.json`), 'utf8'))).team
  } catch {
    return undefined
  }
}

/** 列全部团队（坏的跳过）。 */
export function listTeamSpecs(dir: string): TeamSpec[] {
  const teams: TeamSpec[] = []
  for (const id of listTeamIds(dir)) {
    const team = readTeamSpec(dir, id)
    if (team !== undefined) teams.push(team)
  }
  return teams
}

/** 写一个团队（`<dir>/<id>.json`）；id 非法抛。 */
export function writeTeamSpec(dir: string, team: TeamSpec): string {
  if (!isValidExpertId(team.id)) throw new Error(`非法团队 id：${team.id}`)
  mkdirSync(dir, { recursive: true })
  const path = join(dir, `${team.id}.json`)
  writeFileSync(path, `${JSON.stringify(team, undefined, 2)}\n`)
  return path
}

/** 删一个团队。 */
export function removeTeamSpec(dir: string, id: string): boolean {
  if (!isValidExpertId(id)) return false
  const path = join(dir, `${id}.json`)
  if (!existsSync(path)) return false
  rmSync(path, { force: true })
  return true
}

/**
 * 拼「团队说明」——注入团长 persona 后缀。
 *
 * ⚠️ 不要在这里写 `{{...}}`：内核 persona 模板只注册 `provider`/`model` 两个变量，
 * 未知变量会让每轮 prompt 构建直接失败（踩坑 §2.42）。
 *
 * 「必须真实派发、不要自己模拟」这句是实测补的：换用 DeepSeek V4.1 Flash 后，团长会**在回复里
 * 扮演两个角色**并声称「本次未发生真实派发」——把角色写清楚也没用，得显式禁止模拟。
 * @param team - 团队定义。
 * @returns 说明文本（纯静态）。
 */
export function teamBrief(team: TeamSpec): string {
  const roles = team.roles.map((role) => `- ${role.name}：${role.persona ?? '（按团队目标自行发挥）'}`).join('\n')
  const how = team.strategy === 'sequential'
    ? '按顺序派发：把前一个角色的结论写进下一个角色的【上下文】，最后汇总。'
    : '一次并行派发多个角色（可以多次调用 subagent），等全部返回后汇总。'
  return [
    `【专家团「${team.name}」】你是团长，负责把任务拆给下列角色，并汇总他们的结果。`,
    roles,
    `派发方式：${how}`,
    '必须用 subagent 工具真实派发每个角色；不要自己在回复里扮演角色、模拟或假装已经派发。',
    '每次派发都要写清【任务】【上下文】【输出要求】；子代理看不到本会话历史，上下文必须自己带上。',
    '最后整合成一份答复，注明每条结论来自哪个角色；某个角色失败要如实说明，不要编造。',
  ].join('\n')
}

/**
 * 把团队合成为**团长专家 delta**（基座 ⊕ 团长 delta ⊕ 团队说明）。
 * @param team - 团队定义。
 * @param lead - 团长专家的 delta（缺省＝纯基座）。
 * @returns 可直接 `composeExpert` 的 delta（id ＝ 团队 id）。
 */
export function composeTeamDelta(team: TeamSpec, lead?: ExpertDelta): ExpertDelta {
  const suffix = [lead?.persona.suffix, teamBrief(team)].filter((part) => part !== undefined && part !== '').join('\n\n')
  const enable = [...new Set([...(lead?.tools.enable ?? []), 'tool-subagent'])]
  // 团长必须能派发 ⇒ 从 disable 里剔除 `tool-subagent`（用户勾掉也不生效，团的功能性优先）。
  const disable = (lead?.tools.disable ?? []).filter((id) => id !== 'tool-subagent')
  return {
    id: team.id,
    name: team.name,
    description: team.description,
    persona: {
      ...(lead?.persona.prefix === undefined ? {} : { prefix: lead.persona.prefix }),
      suffix,
    },
    tools: {
      enable,
      ...(disable.length === 0 ? {} : { disable }),
    },
    ...(lead?.skills === undefined ? {} : { skills: lead.skills }),
    ...(lead?.examples === undefined ? {} : { examples: lead.examples }),
  }
}
