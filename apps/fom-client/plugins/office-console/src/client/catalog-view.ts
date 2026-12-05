/**
 * office-console 的**视图逻辑**（纯函数，无 React）——从面板组件抽出来以便单测。
 */

/** 目录条目（来自 `/office/catalog`）。 */
export interface CatalogEntry {
  id: string
  kind: string
  name: string
  description?: string
  version?: string
  category?: string
  icon?: string
  /** 来源：`platform`（平台内置/下发）或 `local`（本地自建）。 */
  origin?: string
  /** 平台默认是否开启（宿主用它给启用位播种；客户端只读展示）。 */
  defaultEnabled?: boolean
  source?: { kind?: string; ref?: string }
  /**
   * 结构化配置（连接器的 `transport`/`auth`/`scopes`…）。技能/专家没有；
   * 连接器配置表单靠它驱动（T1 从 `/office/catalog` 带下来）。
   */
  spec?: Record<string, unknown>
  /** 标签（搜索用）。 */
  tags?: readonly string[]
}

/** 市场 / 已安装 双态。 */
export type ConsoleView = 'market' | 'installed'

/**
 * 卡片主按钮要执行的动作。
 *
 * ⚠️ 两类连接器的语义**不同**，不可混为一谈：
 * - `mcp`（如 `cunzhao`）＝真装/卸独立 bundle ⇒ 走 `connector.install/remove`
 * - `bundle`（如飞书 `office-feishu`，随包常驻）＝没有 bundle 可装 ⇒ 只能走 `capability.toggle`
 *
 * 本地技能/专家有「删除」语义，也各自走自己的 action（不是 `capability.toggle`）。
 */
export type EntryAction =
  | { readonly kind: 'install-connector'; readonly ref: string }
  | { readonly kind: 'remove-skill'; readonly slug: string }
  | { readonly kind: 'remove-expert'; readonly id: string }
  | { readonly kind: 'toggle' }

/**
 * 由目录条目判定主按钮动作（纯函数，UI 与单测共用）。
 *
 * 判据是 `source.kind` 而**不是**「有没有 ref」：飞书条目同样带 ref
 * （`source:{kind:'bundle', ref:'office-feishu'}`），按 ref 判会把它当成可装卸，
 * 而 `executor` 对常驻插件做 `connector.install` 是错的。
 * @param entry - 目录条目。
 * @returns 动作描述。
 */
export function actionOf(entry: CatalogEntry): EntryAction {
  if (entry.kind === 'connector') {
    const ref = entry.source?.ref ?? ''
    return entry.source?.kind === 'mcp' && ref !== ''
      ? { kind: 'install-connector', ref }
      : { kind: 'toggle' }
  }
  if (entry.origin === 'local') {
    if (entry.kind === 'skill') return { kind: 'remove-skill', slug: entry.id.replace(/^skill:/u, '') }
    if (entry.kind === 'expert') return { kind: 'remove-expert', id: entry.id.replace(/^expert:/u, '') }
  }
  return { kind: 'toggle' }
}

/** 主按钮动作对应的服务端 action 名（按角色决策要用它，不能用「连接器＝连接器」粗判）。 */
export type EntryActionName = 'connector.install' | 'connector.remove' | 'skill.remove' | 'expert.remove' | 'capability.toggle'

/**
 * 主按钮当前会发出的 action 名。
 * @param entry - 目录条目。
 * @param installed - 当前启用/安装态（决定装卸方向）。
 * @returns 服务端 action 名。
 */
export function actionNameOf(entry: CatalogEntry, installed: boolean): EntryActionName {
  const action = actionOf(entry)
  switch (action.kind) {
    case 'install-connector':
      return installed ? 'connector.remove' : 'connector.install'
    case 'remove-skill':
      return 'skill.remove'
    case 'remove-expert':
      return 'expert.remove'
    default:
      return 'capability.toggle'
  }
}

/**
 * 目录技能条目 → 专家 `skills` 过滤值。
 * 目录 id 是 `skill:<name>`，而 `office-skills` 的过滤按**技能名/slug** ⇒ 去掉前缀。
 * @param id - 目录条目 id。
 * @returns 过滤值（无前缀时原样返回）。
 */
export function skillRefOf(id: string): string {
  return id.replace(/^skill:/u, '')
}

/** 按 `kind` 分组（保序）。 */export function groupByKind(entries: readonly CatalogEntry[]): Record<string, CatalogEntry[]> {
  const out: Record<string, CatalogEntry[]> = {}
  for (const entry of entries) (out[entry.kind] ??= []).push(entry)
  return out
}

/** 分类去重（保序，剔空）。 */
export function categoriesOf(entries: readonly CatalogEntry[]): string[] {
  return [...new Set(entries.map((e) => e.category).filter((c): c is string => c !== undefined && c !== ''))]
}

/** 视图过滤：市场/已安装 + 分类 + 关键字。 */
export function filterEntries(
  entries: readonly CatalogEntry[],
  view: ConsoleView,
  category: string | null,
  enabled: Record<string, boolean>,
  query = '',
): CatalogEntry[] {
  let list = [...entries]
  if (view === 'installed') list = list.filter((e) => enabled[e.id] === true)
  if (category !== null) list = list.filter((e) => e.category === category)
  const q = query.trim().toLowerCase()
  if (q !== '') {
    list = list.filter((e) => {
      const haystack = [e.name, e.description ?? '', e.category ?? '', e.id, e.source?.ref ?? '', ...(e.tags ?? [])]
      return haystack.some((value) => value.toLowerCase().includes(q))
    })
  }
  return list
}
