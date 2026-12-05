/**
 * `office-experts` 插件壳（C4）：把**专家 delta** 与**基座组合**合成 preset，注册进内核 `ctx.agentPresets`。
 *
 * 两源（对齐目录）：**基座**（`base.ts`，平台所有、随包维护）+ **专家 delta**（`$DSH_HOME/office/presets/*.json`，
 * 用户自建）。启动扫 delta → `composeExpert` → `register`；基座升级自动惠及所有专家。
 *
 * `inject:['agentPresets']` ⇒ 依赖内核 preset 注册表；服务不在（CLI 形态）就不装。
 */

import { homedir } from 'node:os'
import { join } from 'node:path'
import { existsSync } from 'node:fs'
import type { Context } from '@deepseek-ai/cordis'
import { composeExpert, type PresetDefinition } from './compose.ts'
import { BUNDLED_EXPERTS, bundledExpertName } from './bundled.ts'
import { EXPERT_PRESETS_DIR, PresetInputError, listExpertDeltas, readExpertDelta, removeExpertDelta, writeExpertDelta, type ExpertDelta } from './delta.ts'
import {
  TEAM_DIR,
  TeamInputError,
  composeTeamDelta,
  listTeamIds,
  readTeamSpec,
  removeTeamSpec,
  teamIdProblem,
  writeTeamSpec,
  type TeamSpec,
} from './team.ts'
import { createExpertTools } from './tool.ts'

export * from './base.ts'
export * from './bundled.ts'
export * from './compose.ts'
export * from './delta.ts'
export * from './team.ts'
export * from './tool.ts'

export const name = 'office-experts'
export const inject = ['agentPresets', 'tools']

/** `agentPresets` 服务的最小面（只取 `register`，不依赖内核类型导出）。 */
interface AgentPresetsLike {
  register: (definition: PresetDefinition) => Promise<() => Promise<void>>
}

/** `tools` 服务的最小面（只取 `register`）。 */
interface ToolsLike {
  register: (tool: unknown) => () => void
}

/** 专家服务面（供控制台等消费：写 delta **并立即注册**）。 */
export interface OfficeExperts {
  /** 写 delta + 注册 preset；返回 delta 文件路径。 */
  create(delta: ExpertDelta): Promise<string>
  /** 改已有 delta + 重新注册（注销旧 preset）；不存在时抛错。 */
  update(delta: ExpertDelta): Promise<string>
  /** 删 delta + 注销 preset。 */
  remove(id: string): boolean
  /** 写团队 + 注册团长 preset（id ＝ 团队 id）；与专家 id 冲突时抛错。 */
  createTeam(team: TeamSpec): Promise<string>
  /** 改已有团队 + 重新注册团长；不存在时抛错。 */
  updateTeam(team: TeamSpec): Promise<string>
  /** 删团队 + 注销团长 preset。 */
  removeTeam(id: string): boolean
}

declare module '@deepseek-ai/cordis' {
  interface Context {
    /** 专家写入口（由 `office-experts` 提供）。 */
    officeExperts: OfficeExperts
  }
}

/** 解析 `$DSH_HOME`（与内核一致：环境变量优先，否则 `~/.dsh`）。 */
export function resolveDshHome(): string {
  const home = process.env.DSH_HOME
  return home !== undefined && home !== '' ? home : join(homedir(), '.dsh')
}

/**
 * 专家 delta 目录。
 * @param home - Harness home，缺省 `$DSH_HOME`。
 * @returns `presets` 目录绝对路径。
 */
export function expertPresetsDir(home: string = resolveDshHome()): string {
  return join(home, 'office', EXPERT_PRESETS_DIR)
}

/**
 * 专家团目录。
 * @param home - Harness home，缺省 `$DSH_HOME`。
 * @returns `teams` 目录绝对路径。
 */
export function teamDir(home: string = resolveDshHome()): string {
  return join(home, 'office', TEAM_DIR)
}

/**
 * 扫 delta 目录并合成 preset 定义（升序）。
 * @param dir - delta 目录。
 * @returns preset 定义（坏 delta 跳过）。
 */
export function loadExpertDefinitions(dir: string): PresetDefinition[] {
  const definitions: PresetDefinition[] = []
  for (const id of listExpertDeltas(dir)) {
    const delta = readExpertDelta(dir, id)
    if (delta !== undefined) definitions.push(composeExpert(delta))
  }
  return definitions
}

/**
 * 把专家注册进 `agentPresets`（卸载时逐个注销），挂 `expert_create` 工具（对话式创建），
 * 并提供 `officeExperts` 服务（供控制台表单创建 → **写 + 立即注册**，不必重启）。
 * @param ctx - 插件上下文。
 */
export function apply(ctx: Context): void {
  const presets = ctx.get('agentPresets') as AgentPresetsLike | undefined
  if (presets === undefined) throw new Error('office-experts: agentPresets 服务缺失')
  const tools = ctx.get('tools') as ToolsLike | undefined
  if (tools === undefined) throw new Error('office-experts: tools 服务缺失')
  const dir = expertPresetsDir()
  const teamsDir = teamDir()
  const disposers = new Map<string, () => Promise<void>>()
  /** 注销指定 id 的已注册 preset（存在才做）。 */
  const disposePreset = async (id: string): Promise<void> => {
    const dispose = disposers.get(id)
    if (dispose === undefined) return
    disposers.delete(id)
    await dispose()
  }
  const create = async (delta: ExpertDelta): Promise<string> => {
    // 随包专家占用同一套 preset id：用户新建/导入同名会顶掉它，直接按输入错误拒。
    const bundled = bundledExpertName(delta.id)
    if (bundled !== undefined) throw new PresetInputError(`「${delta.id}」是随包专家（${bundled}），请换一个标识`)
    // 团队与专家共用 preset 命名空间：同名会让团队的团长 preset 被顶掉。
    if (existsSync(join(teamsDir, `${delta.id}.json`))) {
      throw new PresetInputError(`「${delta.id}」已是专家团：专家与团队共用 preset 命名空间，请换一个标识`)
    }
    // 同 id 已注册（新建时重名 / 导入覆盖）⇒ 先注销，避免重复注册同一 preset。
    await disposePreset(delta.id)
    const path = writeExpertDelta(dir, delta)
    // 立即注册 ⇒ 新建的专家不必重启即可召唤。
    const dispose = await presets.register(composeExpert(delta))
    disposers.set(delta.id, dispose)
    return path
  }
  const update = async (delta: ExpertDelta): Promise<string> => {
    // 只允许改**已存在**的本地专家；不存在按输入错误抛，别静默新建。
    if (!existsSync(join(dir, `${delta.id}.json`))) throw new Error(`专家不存在：${delta.id}`)
    // 先注销旧 preset，再写新 delta 并重新注册 ⇒ 改完立刻生效（无需重启）。
    await disposePreset(delta.id)
    const path = writeExpertDelta(dir, delta)
    const dispose = await presets.register(composeExpert(delta))
    disposers.set(delta.id, dispose)
    return path
  }
  const remove = (id: string): boolean => {
    const removed = removeExpertDelta(dir, id)
    const dispose = disposers.get(id)
    if (dispose !== undefined) {
      disposers.delete(id)
      void dispose()
    }
    return removed
  }
  /** 团长 delta：团队声明的 lead 专家（缺省＝纯基座）。 */
  const leadDeltaOf = (team: TeamSpec): ExpertDelta | undefined =>
    team.lead === undefined ? undefined : readExpertDelta(dir, team.lead)
  const registerTeam = async (team: TeamSpec): Promise<void> => {
    await disposePreset(team.id)
    const dispose = await presets.register(composeExpert(composeTeamDelta(team, leadDeltaOf(team))))
    disposers.set(team.id, dispose)
  }
  const createTeam = async (team: TeamSpec): Promise<string> => {
    // preset 注册表是**单命名空间**：团队 id 与专家 id（含随包专家）重名会互相顶掉。
    const bundled = bundledExpertName(team.id)
    const problem = bundled === undefined
      ? teamIdProblem(team.id, {
        teamExists: existsSync(join(teamsDir, `${team.id}.json`)),
        expertExists: existsSync(join(dir, `${team.id}.json`)),
      })
      : `「${team.id}」是随包专家（${bundled}），请换一个标识`
    if (problem !== undefined) throw new TeamInputError(problem)
    const path = writeTeamSpec(teamsDir, team)
    await registerTeam(team)
    return path
  }
  const updateTeam = async (team: TeamSpec): Promise<string> => {
    if (!existsSync(join(teamsDir, `${team.id}.json`))) throw new TeamInputError(`专家团不存在：${team.id}`)
    const path = writeTeamSpec(teamsDir, team)
    await registerTeam(team)
    return path
  }
  const removeTeam = (id: string): boolean => {
    const removed = removeTeamSpec(teamsDir, id)
    const dispose = disposers.get(id)
    if (dispose !== undefined) {
      disposers.delete(id)
      void dispose()
    }
    return removed
  }
  ctx.effect(() => {
    // 随包专家先注册（同名本地 delta 存在时让用户文件优先——`create` 已拦，这里兜手动放文件）。
    const bundledDefinitions = BUNDLED_EXPERTS
      .filter((delta) => !existsSync(join(dir, `${delta.id}.json`)))
      .map((delta) => composeExpert(delta))
    const definitions = loadExpertDefinitions(dir)
    const teamDefinitions: PresetDefinition[] = []
    for (const id of listTeamIds(teamsDir)) {
      const team = readTeamSpec(teamsDir, id)
      if (team === undefined) continue
      // 与专家重名 ⇒ 跳过团队（专家优先；创建时已拦，这里兜手工改动）。
      if (existsSync(join(dir, `${id}.json`))) continue
      teamDefinitions.push(composeExpert(composeTeamDelta(team, leadDeltaOf(team))))
    }
    const logger = ctx.logger('office-experts')
    // **逐个**注册：并发 register 会在 preset 挂载期撞「cannot create effect on inactive context」，
    // 一个专家的坏定义也不该把整个宿主启动打掉（真机 pkg-47 后实测）。
    let disposed = false
    void (async () => {
      for (const definition of [...bundledDefinitions, ...definitions, ...teamDefinitions]) {
        if (disposed) return
        try {
          const dispose = await presets.register(definition)
          if (disposed) {
            await dispose()
            return
          }
          // 记进 `disposers` ⇒ 「编辑」能注销启动期注册的 preset，重新注册。
          disposers.set(definition.id, dispose)
        } catch (error) {
          logger.warn(`preset ${definition.id} 注册失败：${String(error)}`)
        }
      }
    })()
    return async () => {
      disposed = true
      const all = [...disposers.values()]
      disposers.clear()
      await Promise.allSettled(all.map((dispose) => dispose()))
    }
  })
  ctx.effect(() => {
    const expertTools = createExpertTools({ create: async (delta) => ({ id: delta.id, path: await create(delta) }) })
    return tools.register(expertTools.create)
  })
  ctx.effect(() => ctx.reflect.provide('officeExperts', { create, update, remove, createTeam, updateTeam, removeTeam }))
}

export default { name, inject, apply }
