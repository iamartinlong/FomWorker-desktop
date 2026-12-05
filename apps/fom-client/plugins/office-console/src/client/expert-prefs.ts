/**
 * 专家卡的**本地偏好**：置顶与最近使用（localStorage，纯函数便于单测）。
 *
 * 只存 id，不存内容；跨设备/组织共享留平台侧。
 */

/** 偏好。 */
export interface ExpertPrefs {
  readonly pinned: readonly string[]
  readonly recent: readonly string[]
}

/** 存储键。 */
export const EXPERT_PREFS_KEY = 'office.experts.prefs'

/** 最近使用上限。 */
export const MAX_RECENT = 8

/** localStorage 的最小面（单测注入假件）。 */
export interface StorageLike {
  getItem: (key: string) => string | null
  setItem: (key: string, value: string) => void
}

const EMPTY: ExpertPrefs = { pinned: [], recent: [] }

function strings(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []
}

/**
 * 读偏好（坏 JSON / 缺字段 ⇒ 空）。
 * @param storage - localStorage 或假件。
 * @returns 偏好。
 */
export function readExpertPrefs(storage: StorageLike | undefined): ExpertPrefs {
  if (storage === undefined) return EMPTY
  try {
    const raw = storage.getItem(EXPERT_PREFS_KEY)
    if (raw === null) return EMPTY
    const parsed = JSON.parse(raw) as Record<string, unknown>
    return { pinned: strings(parsed.pinned), recent: strings(parsed.recent) }
  } catch {
    return EMPTY
  }
}

/**
 * 写偏好。
 * @param storage - localStorage 或假件。
 * @param prefs - 偏好。
 */
export function writeExpertPrefs(storage: StorageLike | undefined, prefs: ExpertPrefs): void {
  try {
    storage?.setItem(EXPERT_PREFS_KEY, JSON.stringify(prefs))
  } catch {
    // 存储不可用不影响主流程。
  }
}

/**
 * 切换置顶。
 * @param prefs - 当前偏好。
 * @param id - 专家 id（目录 `expert:<slug>`）。
 * @returns 新偏好。
 */
export function togglePin(prefs: ExpertPrefs, id: string): ExpertPrefs {
  return prefs.pinned.includes(id)
    ? { ...prefs, pinned: prefs.pinned.filter((item) => item !== id) }
    : { ...prefs, pinned: [id, ...prefs.pinned] }
}

/**
 * 记一次最近使用（去重、置顶到最前、截断）。
 * @param prefs - 当前偏好。
 * @param id - 专家 id。
 * @returns 新偏好。
 */
export function markRecent(prefs: ExpertPrefs, id: string): ExpertPrefs {
  return { ...prefs, recent: [id, ...prefs.recent.filter((item) => item !== id)].slice(0, MAX_RECENT) }
}

/**
 * 按「置顶 → 最近 → 原顺序」排序。
 * @param entries - 条目（按 id 匹配偏好）。
 * @param prefs - 偏好。
 * @returns 新数组。
 */
export function orderExperts<T extends { readonly id: string }>(entries: readonly T[], prefs: ExpertPrefs): T[] {
  const byId = new Map(entries.map((entry) => [entry.id, entry]))
  const seen = new Set<string>()
  const out: T[] = []
  for (const id of [...prefs.pinned, ...prefs.recent]) {
    const entry = byId.get(id)
    if (entry === undefined || seen.has(id)) continue
    seen.add(id)
    out.push(entry)
  }
  for (const entry of entries) {
    if (!seen.has(entry.id)) out.push(entry)
  }
  return out
}
