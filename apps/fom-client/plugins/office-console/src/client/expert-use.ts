/**
 * 「召唤专家」的纯逻辑：从工作区列表里挑**最近活跃**的一个，作为新会话的落点。
 *
 * 与内核 `ui-workspace/src/client/navigation.ts` 的 `recentWorkspace` 同口径：
 * 取工作区内最新会话的 `updatedAt`；没有会话时回落到 `createdAt`；都没有则不选。
 */

/** 工作区列表的最小面（来自客户端 `workspaces` 快照）。 */
export interface WorkspaceSummaryLike {
  readonly workspaceId: string
  readonly sessionIds: readonly string[]
  readonly createdAt: string
}

/** 会话摘要的最小面（来自客户端 `sessions` 快照）。 */
export interface SessionSummaryLike {
  readonly updatedAt: number
}

/**
 * 选最近活跃的工作区。
 * @param workspaces - 工作区列表。
 * @param sessions - 会话摘要（按 id）。
 * @returns 工作区 id；一个都没有时 `undefined`。
 */
export function recentWorkspaceId(
  workspaces: readonly WorkspaceSummaryLike[],
  sessions: Readonly<Record<string, SessionSummaryLike>>,
): string | undefined {
  let selected: string | undefined
  let selectedTime = Number.NEGATIVE_INFINITY
  for (const workspace of workspaces) {
    let latest = Number.NEGATIVE_INFINITY
    for (const sessionId of workspace.sessionIds) {
      const session = sessions[sessionId]
      if (session !== undefined) latest = Math.max(latest, session.updatedAt)
    }
    if (latest === Number.NEGATIVE_INFINITY) latest = Date.parse(workspace.createdAt)
    if (selected === undefined || latest > selectedTime) {
      selected = workspace.workspaceId
      selectedTime = latest
    }
  }
  return selected
}

/** roster 里的一条 preset（只取健康判定所需字段）。 */
export interface PresetRowLike {
  readonly id: string
  readonly broken?: string
}

/** 专家 preset 的可用状态。 */
export type PresetState =
  | { readonly kind: 'ok' }
  | { readonly kind: 'broken'; readonly reason: string }
  | { readonly kind: 'missing' }

/**
 * 把 `agentPresets.list()` 的 roster 折成 `id → broken 原因 | null`。
 * @param presets - roster。
 * @returns 健康映射（`null` = 健康）。
 */
export function presetHealthOf(presets: readonly PresetRowLike[]): Record<string, string | null> {
  return Object.fromEntries(presets.map((preset) => [preset.id, preset.broken ?? null]))
}

/**
 * 查一个专家 preset 的状态。
 * @param health - `presetHealthOf` 的结果；未加载时传 `undefined`。
 * @param id - preset id（目录条目的 `source.ref`）。
 * @returns 状态；roster 里没有 ⇒ `missing`（平台专家未注册时会这样）。
 */
export function presetStateOf(health: Record<string, string | null> | undefined, id: string | undefined): PresetState {
  if (health === undefined || id === undefined || id === '') return { kind: 'missing' }
  if (!Object.hasOwn(health, id)) return { kind: 'missing' }
  const broken = health[id]
  return broken === null || broken === undefined ? { kind: 'ok' } : { kind: 'broken', reason: broken }
}

/**
 * 可用的排前面（稳定分区）：`missing`（平台未上线）与 `broken` 放到末尾，
 * 组内保持传入顺序（置顶/最近已在 `orderExperts` 里排过）。
 * @param entries - 已排序的目录条目。
 * @param refOf - 取 preset id。
 * @param health - `presetHealthOf` 的结果。
 * @returns 新数组（不改入参）。
 */
export function availableFirst<T>(
  entries: readonly T[],
  refOf: (entry: T) => string | undefined,
  health: Record<string, string | null> | undefined,
): T[] {
  const usable: T[] = []
  const rest: T[] = []
  for (const entry of entries) (presetStateOf(health, refOf(entry)).kind === 'ok' ? usable : rest).push(entry)
  return [...usable, ...rest]
}
