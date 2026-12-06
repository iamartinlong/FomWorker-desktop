import { useCallback, useEffect, useRef, useState } from 'react'
import {
  Button,
  Input,
  Menu,
  Modal,
  Pill,
  SegmentedControl,
  Tag,
  Toast,
  type MenuEntry,
  type TagTone,
} from '@deepseek-ai/dsh-client-ui-primitives'
import { Card, LineTabs } from '@fominfo/dsh-ui'
import { type CatalogEntry, actionNameOf, actionOf, categoriesOf, type ConsoleView, filterEntries, groupByKind } from './catalog-view.ts'
import { CreateExpertDialog, CreateSkillDialog, ImportDialog, type ExpertDraft, type SkillDraft, type SubmitResult } from './dialogs.tsx'
import { ApprovalDialog, type PendingApproval } from './ApprovalDialog.tsx'
import { ExpertDetailDialog, type ExpertDetailSpec } from './ExpertDetailDialog.tsx'
import { SkillDetailDialog, type SkillDetailSpec } from './SkillDetailDialog.tsx'
import { markRecent, orderExperts, readExpertPrefs, togglePin, writeExpertPrefs, type ExpertPrefs, type StorageLike } from './expert-prefs.ts'
import { draftFromExpert } from './expert-templates.ts'
import { availableFirst, presetStateOf, type PresetState } from './expert-use.ts'
import { ConnectorConfigDialog } from './ConnectorConfigDialog.tsx'
import { formatAgo } from './connector-health-view.ts'
import { TeamSection, type TeamView } from './TeamSection.tsx'
import type { ImportKind } from './import-check.ts'
import css from './ConsolePage.module.css'

/** 能力类型（四个 tab：技能 / 专家 / 专家团 / 连接器）。 */
type Kind = 'skill' | 'expert' | 'team' | 'connector'

/** 四个 tab。 */
const TABS = [
  { kind: 'skill', label: '技能', hint: 'SKILL.md 能力包' },
  { kind: 'expert', label: '专家', hint: '角色化 Agent 预设' },
  { kind: 'team', label: '专家团', hint: '团长 + 角色的协作单元' },
  { kind: 'connector', label: '连接器', hint: '飞书 / MCP 等外部接入' },
] as const

/** 主 tab（line 型，顶级导航）。 */
const TAB_ITEMS = [
  { value: 'skill', label: '技能', id: 'office-console-tab-skill', panelId: 'office-console-panel-skill' },
  { value: 'expert', label: '专家', id: 'office-console-tab-expert', panelId: 'office-console-panel-expert' },
  { value: 'team', label: '专家团', id: 'office-console-tab-team', panelId: 'office-console-panel-team' },
  { value: 'connector', label: '连接器', id: 'office-console-tab-connector', panelId: 'office-console-panel-connector' },
] as const

/** 每类标签色调（走 `Tag` 的 tone，不写颜色字面量）。 */
const KIND_TONE: Record<Kind, TagTone> = { skill: 'info', expert: 'warning', team: 'neutral', connector: 'success' }

/** 市场 / 已安装 双态（ui-primitives `SegmentedControl`）。 */
const VIEW_OPTIONS = [
  { value: 'market', label: '市场' },
  { value: 'installed', label: '已安装' },
] as const

/** 目录条目（来自 `/office/catalog`）——形状见 `./catalog-view.ts`。 */

/** 待审批记录（只含非机密字段）。 */

interface PageState {
  status: 'loading' | 'ready' | 'error'
  entries?: CatalogEntry[]
  operatorRole?: string
  enabled?: Record<string, boolean>
  decisions?: Record<string, { allowed?: boolean }>
  approvals?: PendingApproval[]
  /** 连接器装卸是否真启用（宿主 `enableInstaller`）；false ⇒ 装卸只会 dry-run。 */
  installerEnabled?: boolean
  /** preset 健康映射（id → broken 原因 | null）；未加载时缺省。 */
  presetHealth?: Record<string, string | null>
  /** 专家团（宿主现读 `$DSH_HOME/office/teams`）。 */
  teams?: TeamView[]
  /** 连接器最后一次测活（宿主落盘）；slug → 结果。 */
  connectorHealth?: Record<string, { ok: boolean; tools?: string[]; error?: string; ms: number; at: string }>
  /** 停用的技能名（宿主落盘 `skills-disabled.json`）。 */
  disabledSkills?: string[]
  error?: string
}

async function getJson(url: string): Promise<Record<string, unknown>> {
  const res = await fetch(url, { credentials: 'same-origin' })
  if (!res.ok) throw new Error('HTTP ' + res.status)
  return (await res.json()) as Record<string, unknown>
}

async function postJson(url: string): Promise<{ status: number; payload: unknown }> {
  const res = await fetch(url, { method: 'POST', credentials: 'same-origin' })
  let payload: unknown = null
  try {
    payload = await res.json()
  } catch {
    /* 非 JSON */
  }
  return { status: res.status, payload }
}

async function postAction(body: unknown): Promise<{ status: number; payload: unknown }> {
  const res = await fetch('/api/office/console/action', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  })
  let payload: unknown = null
  try {
    payload = await res.json()
  } catch {
    /* 非 JSON */
  }
  return { status: res.status, payload }
}

/** 目录条目卡片（T6：平台层连接器多一个「配置」入口；主按钮按 `source.kind` 分流）。 */
function EntryCard({ entry, enabled, canAct, canExport, canConfigure, canEdit, canEditSkill, canEditConnector, canTest, pinned, recent, presetStatus, testResult, health, disabledSkill, onToggle, onConnector, onSkillRemove, onExpertRemove, onEdit, onTest, onUse, onPin, onDetail, onExport, onConfigure, onToggleSkill }: {
  entry: CatalogEntry
  enabled: boolean
  canAct: boolean
  canExport: boolean
  canConfigure: boolean
  canEdit: boolean
  canEditSkill: boolean
  canEditConnector: boolean
  canTest: boolean
  pinned: boolean
  recent: boolean
  presetStatus: PresetState
  testResult?: { ok: boolean; tools?: string[]; error?: string; ms: number }
  health?: { ok: boolean; tools?: string[]; error?: string; ms: number; at: string }
  disabledSkill: boolean
  onToggle: (id: string, on: boolean) => void
  onConnector: (id: string, ref: string, install: boolean) => void
  onSkillRemove: (slug: string, name: string) => void
  onExpertRemove: (id: string) => void
  onEdit: (entry: CatalogEntry) => void
  onTest: (ref: string) => void
  onUse: ((presetId: string, entryId: string) => void) | undefined
  onPin: (id: string) => void
  onDetail: (entry: CatalogEntry) => void
  onExport: (entry: CatalogEntry) => void
  onConfigure: (id: string) => void
  onToggleSkill: (name: string, enabled: boolean) => void
}) {
  const installed = enabled
  // 判据是 `source.kind`，不是「有没有 ref」（飞书同样带 ref，但它是随包常驻的 bundle）。
  const action = actionOf(entry)
  const connectorRef = entry.source?.ref ?? entry.id.replace(/^connector:/u, '')
  const tab = TABS.find((t) => t.kind === entry.kind)
  const tone = KIND_TONE[entry.kind as Kind] ?? 'neutral'
  const [menuOpen, setMenuOpen] = useState(false)
  /** 次要操作收进「⋯」菜单，卡片上只留主操作（使用/管理/安装/删除）+ 详情。 */
  const more: MenuEntry[] = []
  if (entry.kind === 'expert') more.push({ id: 'pin', label: pinned ? '取消置顶' : '置顶' })
  if (entry.kind === 'expert' && entry.origin === 'local' && canEdit) more.push({ id: 'edit', label: '编辑' })
  if (entry.kind === 'skill' && entry.origin === 'local' && canEditSkill) more.push({ id: 'edit', label: '编辑' })
  if (entry.kind === 'skill' && entry.origin === 'local' && entry.source?.kind === 'skill-provider' && canEditSkill) more.push({ id: 'toggle-skill', label: disabledSkill ? '启用' : '停用' })
  if (entry.kind === 'connector' && entry.origin === 'local' && canEditConnector) more.push({ id: 'edit', label: '编辑' })
  if (entry.kind === 'connector' && canConfigure) more.push({ id: 'configure', label: '配置' })
  if (canTest) more.push({ id: 'test', label: '测试连接' })
  if (canExport) more.push({ id: 'export', label: '导出' })
  const label = action.kind === 'install-connector'
    ? (installed ? '卸载' : '+ 安装')
    : action.kind === 'remove-skill' || action.kind === 'remove-expert'
      ? '删除'
      : entry.kind === 'connector'
        ? (installed ? '停用' : '启用')
        : (installed ? '管理' : '+ 安装')
  return (
    <Card>
      <div className={css.cardHead}>
        <span aria-hidden="true" className={css.bubble}>
          {entry.icon ?? (tab ? tab.label[0] : '·')}
        </span>
        <span className={css.name}>{entry.name}</span>
        <Tag tone={entry.origin === 'local' ? 'neutral' : 'quiet'}>{entry.origin === 'local' ? '本地' : '平台'}</Tag>
        {entry.category ? <Tag tone={tone}>{entry.category}</Tag> : null}
        {pinned ? <Tag tone="warning">置顶</Tag> : null}
        {recent ? <Tag tone="info">最近</Tag> : null}
        {entry.kind === 'expert' && presetStatus.kind === 'broken' ? <Tag tone="danger">不可用</Tag> : null}
        {entry.kind === 'expert' && presetStatus.kind === 'missing' ? <Tag tone="quiet">未注册</Tag> : null}
        {entry.kind === 'skill' && disabledSkill ? <Tag tone="quiet">已停用</Tag> : null}
      </div>
      <div className={css.desc}>{entry.description || '（无描述）'}</div>
      {entry.kind === 'connector' && testResult !== undefined ? (
        <span
          className={`${css.healthRow} ${testResult.ok ? css.healthRowOk : css.healthRowErr}${canTest ? ` ${css.healthRowClickable}` : ''}`}
          role={canTest ? 'button' : undefined}
          tabIndex={canTest ? 0 : undefined}
          title={canTest ? '点击重新测试连接' : undefined}
          onClick={canTest ? () => onTest(connectorRef) : undefined}
          onKeyDown={canTest ? (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onTest(connectorRef) } } : undefined}
        >
          <span aria-hidden>{testResult.ok ? '✓' : '✗'}</span>
          <span>{testResult.ok ? `${testResult.tools?.length ?? 0} 个工具（${testResult.ms}ms）` : testResult.error ?? '未知原因'}</span>
        </span>
      ) : null}
      {entry.kind === 'connector' && testResult === undefined && health !== undefined ? (
        <span
          className={`${css.healthRow} ${health.ok ? css.healthRowOk : css.healthRowErr}${canTest ? ` ${css.healthRowClickable}` : ''}`}
          role={canTest ? 'button' : undefined}
          tabIndex={canTest ? 0 : undefined}
          title={`${health.ok ? (health.tools ?? []).join('\n') : health.error ?? ''}${canTest ? '\n点击重新测试连接' : ''}`}
          onClick={canTest ? () => onTest(connectorRef) : undefined}
          onKeyDown={canTest ? (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onTest(connectorRef) } } : undefined}
        >
          <span aria-hidden>{health.ok ? '✓' : '✗'}</span>
          <span>{health.ok ? `${health.tools?.length ?? 0} 个工具` : '测试失败'}</span>
          <span className={css.healthTime}>· {formatAgo(health.at)}</span>
        </span>
      ) : null}
      <div className={css.foot}>
        <span>v{entry.version || '—'}</span>
        <span>·</span>
        <span className={css.ref}>{entry.source ? entry.source.ref || entry.source.kind : '内置'}</span>
        {installed ? <Tag tone="success">已安装</Tag> : null}
        {entry.kind === 'expert' || entry.kind === 'skill' ? (
          <Button variant="ghost" size="sm" onClick={() => onDetail(entry)}>详情</Button>
        ) : null}
        {entry.kind === 'expert' && onUse !== undefined && presetStatus.kind === 'ok' ? (
          <Button size="sm" variant="primary" title="用此专家新建会话；新会话输入框上方会显示专家名" onClick={() => onUse(entry.source?.ref ?? entry.id.replace(/^expert:/u, ''), entry.id)}>使用</Button>
        ) : null}
        {canAct ? (
          <Button
            size="sm"
            variant={installed ? 'outline' : 'primary'}
            onClick={() => {
              if (action.kind === 'install-connector') onConnector(entry.id, action.ref, !installed)
              else if (action.kind === 'remove-skill') onSkillRemove(action.slug, entry.name)
              else if (action.kind === 'remove-expert') onExpertRemove(action.id)
              else onToggle(entry.id, !enabled)
            }}
          >
            {label}
          </Button>
        ) : null}
        {more.length === 0 ? null : (
          <Menu
            open={menuOpen}
            onClose={() => setMenuOpen(false)}
            items={more}
            align="end"
            portal
            onSelect={(id) => {
              setMenuOpen(false)
              if (id === 'pin') onPin(entry.id)
              else if (id === 'edit') onEdit(entry)
              else if (id === 'toggle-skill') onToggleSkill(entry.id.replace(/^skill:/u, ''), disabledSkill)
              else if (id === 'configure') onConfigure(entry.id)
              else if (id === 'test') onTest(entry.source?.ref ?? entry.id.replace(/^connector:/u, ''))
              else if (id === 'export') onExport(entry)
            }}
            anchor={(
              <Button
                variant="ghost"
                size="sm"
                aria-label={`更多操作：${entry.name}`}
                onClick={() => setMenuOpen((value) => !value)}
              >
                ⋯
              </Button>
            )}
          />
        )}
      </div>
    </Card>
  )
}

/** office-console 主面板（三个 tab；顶级 line tabs + 子级 segment + 筛选 pill；新建/导入走对话框）。 */
export function ConsolePage({ onUseExpert, loadPresetHealth }: {
  onUseExpert?: (id: string) => Promise<{ ok: boolean; text: string }>
  loadPresetHealth?: () => Promise<Record<string, string | null>>
}) {
  const [state, setState] = useState<PageState>({ status: 'loading' })
  const [toast, setToast] = useState<{ id: number; ok: boolean; text: string; tools?: string[]; slug?: string } | null>(null)
  const [toolList, setToolList] = useState<{ slug: string; tools: string[] } | null>(null)
  const toastSeq = useRef(0)
  /** Toast 锚定到控制台内容列（含侧栏时不会偏到窗口中心）。 */
  const pageRef = useRef<HTMLDivElement>(null)
  /** 统一提示：全部走 Toast（可关闭、自动消失）；`null` 立即收起。 */
  const setNotice = useCallback((next: { ok: boolean; text: string } | null) => {
    if (next === null) { setToast(null); return }
    toastSeq.current += 1
    setToast({ id: toastSeq.current, ok: next.ok, text: next.text })
  }, [])
  const [tab, setTab] = useState<Kind>('skill')
  const [view, setView] = useState<ConsoleView>('market')
  const [category, setCategory] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [creating, setCreating] = useState(false)
  const [skillEdit, setSkillEdit] = useState<{ draft: SkillDraft; key: number } | null>(null)
  const [skillRemove, setSkillRemove] = useState<{ slug: string; name: string; experts: { id: string; name: string }[] } | null>(null)
  /** 专家对话框（新建 / 编辑）；编辑时 `draft` 为预填，`key` 保证重新挂载。 */
  const [expertDialog, setExpertDialog] = useState<{ mode: 'create' | 'edit'; draft?: ExpertDraft; key: number } | null>(null)
  const [importing, setImporting] = useState<ImportKind | null>(null)
  /** 连接器配置对话框（T6）：`configure` 配平台层条目，`create` 新建用户自建 MCP。 */
  const [connectorDialog, setConnectorDialog] = useState<{ mode: 'configure' | 'create' | 'edit'; slug?: string } | null>(null)
  /** 本界面发出的 202 操作：审批 id → 原始动作 + 载荷（批准后自动重试）。 */
  const [pendingOps, setPendingOps] = useState<Record<string, { action: string; payload: unknown }>>({})
  /** 待审批弹窗开关（本界面发起的新审批自动打开；关掉后可从工具栏再打开）。 */
  const [approvalOpen, setApprovalOpen] = useState(false)
  /** 已自动弹过的审批 id——「稍后」后不再自动重开同一条。 */
  const autoOpened = useRef<Set<string>>(new Set())
  /** 目录关键字搜索。 */
  const [query, setQuery] = useState('')
  /** 专家置顶 / 最近使用。 */
  const [prefs, setPrefs] = useState<ExpertPrefs>({ pinned: [], recent: [] })
  /** 专家详情弹窗。 */
  const [detailEntry, setDetailEntry] = useState<CatalogEntry | undefined>(undefined)
  /** 详情里的完整定义（本地专家按需读 delta；平台/失败时缺省）。 */
  const [detailSpec, setDetailSpec] = useState<ExpertDetailSpec | undefined>(undefined)
  /** 技能详情（本地技能按需读 `skill.export`）。 */
  const [skillDetail, setSkillDetail] = useState<{ entry: CatalogEntry; spec?: SkillDetailSpec } | null>(null)
  /** 连接器「测试连接」结果（按 slug 保留在卡片上）。 */
  const [testResults, setTestResults] = useState<Record<string, { ok: boolean; tools?: string[]; error?: string; ms: number }>>({})

  const load = useCallback(async () => {
    const [catalog, st, presetHealth] = await Promise.all([
      getJson('/office/catalog'),
      getJson('/office/console/state'),
      loadPresetHealth === undefined ? Promise.resolve(undefined) : loadPresetHealth(),
    ])
    const role = String(st.operatorRole ?? '')
    const actions = await getJson('/office/console/actions?role=' + encodeURIComponent(role))
    const capabilities = (st.capabilities as { id: string; enabled: boolean }[] | undefined) ?? []
    const decisions = (actions.decisions as { action: string; allowed?: boolean }[] | undefined) ?? []
    setState({
      status: 'ready',
      entries: (catalog.entries as CatalogEntry[] | undefined) ?? [],
      operatorRole: role,
      enabled: Object.fromEntries(capabilities.map((c) => [c.id, c.enabled])),
      decisions: Object.fromEntries(decisions.map((d) => [d.action, d])),
      approvals: (st.approvals as PendingApproval[] | undefined) ?? [],
      installerEnabled: st.installerEnabled === true,
      presetHealth,
      teams: (st.teams as TeamView[] | undefined) ?? [],
      connectorHealth: (st.connectorHealth as PageState['connectorHealth']) ?? {},
      disabledSkills: (st.disabledSkills as string[] | undefined) ?? [],
    })
  }, [loadPresetHealth])

  useEffect(() => {
    let alive = true
    load().catch((e: unknown) => {
      if (alive) setState({ status: 'error', error: String((e as Error)?.message ?? e) })
    })
    return () => {
      alive = false
    }
  }, [load])

  // 清空后自动收起。
  useEffect(() => {
    if ((state.approvals ?? []).length === 0) setApprovalOpen(false)
  }, [state.approvals])

  // 本地偏好（置顶 / 最近）只在浏览器侧读一次。
  useEffect(() => {
    setPrefs(readExpertPrefs(typeof localStorage === 'undefined' ? undefined : localStorage))
  }, [])

  // 只对「本界面发起」的新审批自动弹窗；「稍后」后不重复弹同一条（工具栏仍可重开）。
  useEffect(() => {
    const own = (state.approvals ?? []).filter((a) => pendingOps[a.id] !== undefined && !autoOpened.current.has(a.id))
    if (own.length === 0) return
    for (const a of own) autoOpened.current.add(a.id)
    setApprovalOpen(true)
  }, [state.approvals, pendingOps])

  const onToggle = useCallback(
    async (id: string, on: boolean) => {
      setNotice(null)
      const { status, payload } = await postAction({ action: 'capability.toggle', payload: { id, on } })
      if (status === 200) {
        await load()
        setNotice({ ok: true, text: `${id} → ${on ? '安装/启用' : '停用'}` })
      } else if (status === 202) setNotice({ ok: false, text: '需要审批（服务端未批准）' })
      else setNotice({ ok: false, text: `失败：HTTP ${status} ${payload ? JSON.stringify(payload) : ''}` })
    },
    [load],
  )

  const onConnector = useCallback(
    async (id: string, ref: string, install: boolean) => {
      setNotice(null)
      // 宿主没开装卸 ⇒ 别发请求、更别让它走到审批后再 dry-run 报「成功」。
      if (!state.installerEnabled) {
        setNotice({ ok: false, text: '安装功能当前不可用，请联系管理员' })
        return
      }
      const action = install ? 'connector.install' : 'connector.remove'
      const opPayload = { id, ref }
      const { status, payload } = await postAction({ action, payload: opPayload })
      if (status === 200) {
        // 兼容：即便服务端仍回 dry-run，也不能当成功。
        if ((payload as { value?: { dryRun?: boolean } } | null)?.value?.dryRun === true) {
          setNotice({ ok: false, text: '未执行：安装功能当前不可用，请联系管理员' })
          return
        }
        await load()
        setNotice({ ok: true, text: `${id} → ${install ? '已安装' : '已卸载'}` })
      } else if (status === 202) {
        const approvalId = (payload as { approvalId?: string } | null)?.approvalId
        if (approvalId !== undefined) {
          setPendingOps((prev) => ({ ...prev, [approvalId]: { action, payload: opPayload } }))
        }
        await load()
        setNotice({
          ok: false,
          text: approvalId === undefined
            ? '需要审批（服务端未批准）'
            : '需要审批：请在「待审批」里批准，批准后会自动重试',
        })
      } else setNotice({ ok: false, text: `失败：HTTP ${status} ${payload ? JSON.stringify(payload) : ''}` })
    },
    [load, state.installerEnabled],
  )

  /** 批准一条待审批；若是本界面发起的操作，带 `approvalId` 自动重试。 */
  const onApprove = useCallback(async (id: string) => {
    setNotice(null)
    setBusy(true)
    try {
      const decision = await postAction({ action: 'approval.decide', payload: { id, decision: 'grant' } })
      if (decision.status !== 200) {
        setNotice({ ok: false, text: `批准失败：HTTP ${decision.status}` })
        return
      }
      const op = pendingOps[id]
      if (op === undefined) {
        await load()
        setNotice({ ok: true, text: '已批准；请重新发起该操作' })
        return
      }
      const retry = await postAction({ ...op, approvalId: id })
      setPendingOps((prev) => {
        const next = { ...prev }
        delete next[id]
        return next
      })
      if (retry.status === 200) {
        await load()
        if ((retry.payload as { value?: { dryRun?: boolean } } | null)?.value?.dryRun === true) {
          setNotice({ ok: false, text: '未执行：安装功能当前不可用，请联系管理员' })
        } else {
          setNotice({ ok: true, text: '已批准并执行完成' })
        }
      } else if (retry.status === 202) setNotice({ ok: false, text: '仍需审批（服务端未放行）' })
      else setNotice({ ok: false, text: `执行失败：HTTP ${retry.status} ${retry.payload ? JSON.stringify(retry.payload) : ''}` })
    } finally {
      setBusy(false)
    }
  }, [load, pendingOps])

  const onReject = useCallback(async (id: string) => {
    setNotice(null)
    setBusy(true)
    try {
      const r = await postAction({ action: 'approval.decide', payload: { id, decision: 'reject' } })
      setPendingOps((prev) => {
        const next = { ...prev }
        delete next[id]
        return next
      })
      if (r.status === 200) {
        await load()
        setNotice({ ok: true, text: '已拒绝' })
      } else setNotice({ ok: false, text: `拒绝失败：HTTP ${r.status}` })
    } finally {
      setBusy(false)
    }
  }, [load])

  const onCreateSkill = useCallback(async (draft: SkillDraft): Promise<SubmitResult> => {
    setNotice(null)
    setBusy(true)
    try {
      const { status, payload } = await postAction({ action: 'skill.create', payload: draft })
      if (status === 200) {
        setCreating(false)
        await load()
        setNotice({ ok: true, text: `技能 ${draft.slug} 已创建` })
        return { ok: true, message: '已创建' }
      }
      // 失败（含 400 输入类）留在**对话框里**，不落页面通知。
      return { ok: false, message: status === 202 ? '需要审批（服务端未批准）' : `失败：HTTP ${status} ${payload ? JSON.stringify(payload) : ''}` }
    } finally {
      setBusy(false)
    }
  }, [load])

  /** 保存技能编辑（`skill.update`）：失败留在对话框里。 */
  const onUpdateSkill = useCallback(async (draft: SkillDraft): Promise<SubmitResult> => {
    setNotice(null)
    setBusy(true)
    try {
      const { status, payload } = await postAction({ action: 'skill.update', payload: draft })
      if (status === 200) {
        setSkillEdit(null)
        await load()
        setNotice({ ok: true, text: `技能 ${draft.slug} 已更新` })
        return { ok: true, message: '已更新' }
      }
      return { ok: false, message: status === 202 ? '需要审批（服务端未批准）' : `更新失败：HTTP ${status} ${payload ? JSON.stringify(payload) : ''}` }
    } finally {
      setBusy(false)
    }
  }, [load])

  /** 打开技能编辑：先用 `skill.export` 读回正文（本地技能才有）。 */
  const openSkillEditor = useCallback(async (entry: CatalogEntry) => {
    const slug = entry.id.replace(/^skill:/u, '')
    setNotice(null)
    setBusy(true)
    try {
      const { status, payload } = await postAction({ action: 'skill.export', payload: { slug } })
      if (status !== 200) {
        setNotice({ ok: false, text: `读取技能失败：HTTP ${status}` })
        return
      }
      const bundle = (payload as { value?: { bundle?: { name?: string; description?: string; body?: string } } } | undefined)?.value?.bundle
      if (bundle?.body === undefined) {
        setNotice({ ok: false, text: '读取技能失败：返回里没有正文' })
        return
      }
      setSkillEdit({
        key: Date.now(),
        draft: { slug, name: bundle.name ?? entry.name, description: bundle.description ?? '', body: bundle.body },
      })
    } finally {
      setBusy(false)
    }
  }, [])

  const removeSkill = useCallback(async (slug: string) => {
    const { status, payload } = await postAction({ action: 'skill.remove', payload: { slug } })
    if (status === 200) {
      await load()
      setNotice({ ok: true, text: `技能 ${slug} 已删除` })
    } else if (status === 202) setNotice({ ok: false, text: '需要审批（服务端未批准）' })
    else setNotice({ ok: false, text: `失败：HTTP ${status} ${payload ? JSON.stringify(payload) : ''}` })
  }, [load])

  /** 删除技能前先查引用：被专家用着就弹确认，列出引用的专家。 */
  const onSkillRemove = useCallback(async (slug: string, name: string) => {
    setNotice(null)
    const { status, payload } = await postAction({ action: 'skill.usage', payload: { slug } })
    const experts = status === 200
      ? ((payload as { value?: { skill?: { experts?: { id: string; name: string }[] } } } | null)?.value?.skill?.experts ?? [])
      : []
    if (experts.length > 0) {
      setSkillRemove({ slug, name, experts })
      return
    }
    await removeSkill(slug)
  }, [removeSkill])

  const confirmRemoveSkill = useCallback(async () => {
    const target = skillRemove
    if (target === null) return
    setSkillRemove(null)
    await removeSkill(target.slug)
  }, [removeSkill, skillRemove])

  /** 启用/停用技能（写清单 + 刷新注册表；停用期间模型/专家都看不到）。 */
  const onToggleSkill = useCallback(async (name: string, enabled: boolean) => {
    setNotice(null)
    const { status } = await postAction({ action: 'skill.setEnabled', payload: { name, enabled } })
    if (status === 200) {
      await load()
      setNotice({ ok: true, text: `技能「${name}」已${enabled ? '启用' : '停用'}` })
    } else {
      setNotice({ ok: false, text: `操作失败：HTTP ${status}` })
    }
  }, [load])

  /** 删除本地专家 delta（`$DSH_HOME/office/presets/<id>.json`）。后端 `expert.remove` 早就在，此前 UI 没有入口。 */
  const onExpertRemove = useCallback(async (id: string) => {
    setNotice(null)
    const { status, payload } = await postAction({ action: 'expert.remove', payload: { id } })
    if (status === 200) {
      await load()
      setNotice({ ok: true, text: `专家 ${id} 已删除` })
    } else if (status === 202) setNotice({ ok: false, text: '需要审批（服务端未批准）' })
    else setNotice({ ok: false, text: `失败：HTTP ${status} ${payload ? JSON.stringify(payload) : ''}` })
  }, [load])

  const onSaveExpert = useCallback(async (draft: ExpertDraft): Promise<SubmitResult> => {
    const editing = expertDialog?.mode === 'edit'
    setNotice(null)
    setBusy(true)
    try {
      const enable = [draft.planMode ? 'plan-mode' : null, draft.subagent ? 'tool-subagent' : null]
        .filter((id): id is string => id !== null)
      const skills = draft.skills ?? []
      const examples = draft.examples ?? []
      const { status, payload } = await postAction({
        action: editing ? 'expert.update' : 'expert.create',
        payload: {
          id: draft.id,
          name: draft.name,
          description: draft.description,
          persona: draft.personaPrefix === '' ? {} : { prefix: draft.personaPrefix },
          tools: { enable },
          ...(skills.length === 0 ? {} : { skills }),
          ...(examples.length === 0 ? {} : { examples }),
        },
      })
      if (status === 200) {
        setExpertDialog(null)
        await load()
        setNotice({ ok: true, text: editing ? `专家 ${draft.id} 已保存` : `专家 ${draft.id} 已创建` })
        if (!editing && draft.useNow === true && onUseExpert !== undefined) {
          // 创建即召唤：等价于点该卡片的「使用」（建/复用空白会话 → 绑定 preset → 跳过去）。
          const result = await onUseExpert(draft.id)
          if (!result.ok) setNotice({ ok: false, text: result.text })
        }
        return { ok: true, message: editing ? '已保存' : '已创建' }
      }
      return { ok: false, message: status === 202 ? '需要审批（服务端未批准）' : `失败：HTTP ${status} ${payload ? JSON.stringify(payload) : ''}` }
    } finally {
      setBusy(false)
    }
  }, [load, onUseExpert, expertDialog?.mode])

  /** 打开「编辑专家」：读导出包（含人设/技能/高级能力）后预填对话框。 */
  const onEditExpert = useCallback(async (entry: CatalogEntry) => {
    const id = entry.source?.ref ?? entry.id.replace(/^expert:/u, '')
    setNotice(null)
    setBusy(true)
    try {
      const { status, payload } = await postAction({ action: 'expert.export', payload: { id } })
      if (status !== 200) {
        setNotice({ ok: false, text: `读取专家失败：HTTP ${status}` })
        return
      }
      const bundle = (payload as { value?: { bundle?: Record<string, unknown> } } | undefined)?.value?.bundle
      if (bundle === undefined) {
        setNotice({ ok: false, text: '读取专家失败：返回里没有 bundle' })
        return
      }
      setExpertDialog({
        mode: 'edit',
        draft: draftFromExpert({
          id,
          name: String(bundle.name ?? entry.name),
          description: typeof bundle.description === 'string' ? bundle.description : '',
          persona: (bundle.persona as { prefix?: string; suffix?: string } | undefined) ?? {},
          tools: (bundle.tools as { enable?: string[]; disable?: string[] } | undefined) ?? {},
          skills: Array.isArray(bundle.skills) ? bundle.skills.filter((s): s is string => typeof s === 'string') : [],
          examples: Array.isArray(bundle.examples) ? bundle.examples.filter((s): s is string => typeof s === 'string') : [],
        }),
        key: Date.now(),
      })
    } finally {
      setBusy(false)
    }
  }, [])

  /** 「⋯ → 编辑」：技能与专家共用同一个菜单项，按 kind 分流。 */
  const onEditEntry = useCallback(async (entry: CatalogEntry) => {
    if (entry.kind === 'skill') {
      await openSkillEditor(entry)
      return
    }
    if (entry.kind === 'connector') {
      // 自建 MCP：ref 是 slug；平台连接器不走这里（走「配置」）。
      setConnectorDialog({ mode: 'edit', slug: entry.source?.ref ?? entry.id.replace(/^connector:/u, '') })
      return
    }
    await onEditExpert(entry)
  }, [onEditExpert, openSkillEditor])

  /** 打开详情：专家读 delta（技能/示例），技能读 `skill.export`（正文）。 */
  const openDetail = useCallback(async (entry: CatalogEntry) => {
    if (entry.kind === 'skill') {
      setSkillDetail({ entry })
      if (entry.origin !== 'local') return
      const slug = entry.id.replace(/^skill:/u, '')
      try {
        const { status, payload } = await postAction({ action: 'skill.export', payload: { slug } })
        if (status !== 200) return
        const bundle = (payload as {
          value?: { bundle?: { slug?: string; name?: string; description?: string; body?: string } }
        }).value?.bundle
        if (bundle?.body === undefined) return
        setSkillDetail({
          entry,
          spec: {
            slug: bundle.slug ?? slug,
            name: bundle.name ?? entry.name,
            description: bundle.description ?? '',
            body: bundle.body,
          },
        })
      } catch {
        // 读不到就只展示目录元数据。
      }
      return
    }
    setDetailSpec(undefined)
    setDetailEntry(entry)
    if (entry.kind !== 'expert' || entry.origin !== 'local') return
    const id = entry.source?.ref ?? entry.id.replace(/^expert:/u, '')
    try {
      const { status, payload } = await postAction({ action: 'expert.export', payload: { id } })
      if (status !== 200) return
      const bundle = (payload as { value?: { bundle?: Record<string, unknown> } } | undefined)?.value?.bundle
      if (bundle === undefined) return
      setDetailSpec({
        skills: Array.isArray(bundle.skills) ? bundle.skills.filter((s): s is string => typeof s === 'string') : [],
        examples: Array.isArray(bundle.examples) ? bundle.examples.filter((s): s is string => typeof s === 'string') : [],
        tools: (bundle.tools as { enable?: string[] } | undefined) ?? {},
      })
    } catch {
      // 读不到就退回目录元数据（详情仍可看基本信息）。
    }
  }, [])

  /** 测试 MCP 连接器：真实 initialize + tools/list（8s 超时，只读）。 */
  const onTestConnector = useCallback(async (ref: string) => {
    setNotice(null)
    setBusy(true)
    try {
      const { status, payload } = await postAction({ action: 'connector.test', payload: { slug: ref } })
      if (status !== 200) {
        setNotice({ ok: false, text: status === 202 ? '需要审批' : `测试失败：HTTP ${status}` })
        return
      }
      const result = (payload as { value?: { connector?: { ok: boolean; tools?: string[]; error?: string; ms: number } } })
        .value?.connector
      if (result === undefined) {
        setNotice({ ok: false, text: '测试失败：返回里没有结果' })
        return
      }
      setTestResults((current) => ({ ...current, [ref]: result }))
      if (result.ok) {
        // 测试结果是「可核查」的事实：Toast 给摘要 + 行内看工具/关闭，清单放弹窗。
        toastSeq.current += 1
        setToast({
          id: toastSeq.current,
          ok: true,
          text: `测试通过：${result.tools?.length ?? 0} 个工具（${result.ms}ms）`,
          tools: [...(result.tools ?? [])],
          slug: ref,
        })
      } else {
        setNotice({ ok: false, text: `连接失败：${result.error ?? '未知原因'}` })
      }
    } finally {
      setBusy(false)
    }
  }, [])

  /** 召唤本地专家：建/复用空白会话 → 绑定 preset → 跳过去；成功后记「最近使用」。 */
  const onUse = useCallback(async (presetId: string, entryId: string) => {
    if (onUseExpert === undefined) return
    setNotice(null)
    setBusy(true)
    try {
      const result = await onUseExpert(presetId)
      if (result.ok) {
        const next = markRecent(prefs, entryId)
        setPrefs(next)
        writeExpertPrefs(typeof localStorage === 'undefined' ? undefined : localStorage, next)
      }
      setNotice({ ok: result.ok, text: result.text })
    } finally {
      setBusy(false)
    }
  }, [onUseExpert, prefs])

  /** 置顶 / 取消置顶（本地偏好）。 */
  const onPin = useCallback((id: string) => {
    const next = togglePin(prefs, id)
    setPrefs(next)
    writeExpertPrefs(typeof localStorage === 'undefined' ? undefined : localStorage, next)
  }, [prefs])

  const onExport = useCallback(async (entry: CatalogEntry) => {
    setNotice(null)
    const isSkill = entry.kind === 'skill'
    const key = entry.id.replace(/^skill:/u, '').replace(/^expert:/u, '')
    const { status, payload } = await postAction({ action: isSkill ? 'skill.export' : 'expert.export', payload: isSkill ? { slug: key } : { id: key } })
    if (status !== 200) {
      setNotice({ ok: false, text: `导出失败：HTTP ${status} ${payload ? JSON.stringify(payload) : ''}` })
      return
    }
    const bundle = (payload as { value?: { bundle?: unknown } } | null)?.value?.bundle
    const name = `${isSkill ? 'skill' : 'expert'}-${key}.json`
    const url = URL.createObjectURL(new Blob([`${JSON.stringify(bundle, undefined, 2)}\n`], { type: 'application/json' }))
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = name
    anchor.click()
    URL.revokeObjectURL(url)
    setNotice({ ok: true, text: `已导出 ${name}` })
  }, [])

  /** 导入（宿主权威校验）：成功关对话框；失败把**宿主原话**留在对话框里。 */
  const onImport = useCallback(async (kind: ImportKind, bundle: unknown): Promise<SubmitResult> => {
    setNotice(null)
    setBusy(true)
    try {
      const { status, payload } = await postAction({ action: `${kind}.import`, payload: { bundle } })
      if (status === 200) {
        setImporting(null)
        await load()
        setNotice({ ok: true, text: `已导入（${kind === 'skill' ? '技能' : '专家'}）` })
        return { ok: true, message: '已导入' }
      }
      const message = status === 202
        ? '需要审批（服务端未批准）'
        : `导入失败：HTTP ${status} ${payload ? JSON.stringify(payload) : ''}`
      setNotice({ ok: false, text: message })
      return { ok: false, message }
    } finally {
      setBusy(false)
    }
  }, [load])

  if (state.status === 'loading') return <div className={css.page}>加载中…</div>
  if (state.status === 'error') return <div className={css.page}>读取失败：{state.error}</div>

  const byKind = groupByKind(state.entries ?? [])
  const active = TABS.find((t) => t.kind === tab) ?? TABS[0]

  const kindList = byKind[active.kind] ?? []
  const categories = categoriesOf(kindList)
  /** 新建专家时可勾选的技能（仅本产品 provider 的技能；内核 Word/Excel/PPT 不在此列、也不受过滤）。 */
  const skillOptions = (byKind.skill ?? [])
    .filter((entry) => entry.source?.kind === 'skill-provider')
    .map((entry) => ({ id: entry.id, name: entry.name }))
  const filtered = filterEntries(kindList, view, category, state.enabled ?? {}, query)
  const list = active.kind === 'expert'
    ? availableFirst(orderExperts(filtered, prefs), (entry) => entry.source?.ref, state.presetHealth)
    : filtered
  // 新建/导入＝创建（同权限）。**连接器也可新建**（T6：用户自建 MCP），
  // 复用 `connector.install` 那一票（装卸本来就一把，见 host 侧 connector-routes.ts）
  const createAction = active.kind === 'skill' ? 'skill.create' : active.kind === 'expert' ? 'expert.create' : 'connector.install'
  const creatable = !!state.decisions?.[createAction]?.allowed
  const canConfigureConnector = !!state.decisions?.['connector.install']?.allowed

  return (
    <div className={css.page} ref={pageRef}>
      <div className={css.head}>
        <h2 className={css.title}>专家 · 技能 · 连接器</h2>
      </div>

      <div className={css.tabs}>
        <LineTabs
          items={TAB_ITEMS}
          value={tab}
          label="能力类型"
          onChange={(v) => {
            setTab(v)
            setCategory(null)
            setNotice(null)
          }}
        />
      </div>

      {toast === null ? null : (
        <Toast
          key={toast.id}
          text={toast.text}
          anchor={pageRef.current}
          {...(toast.ok
            ? { tone: 'success' as const }
            : { icon: <span className={css.toastWarn} aria-hidden>!</span> })}
          holdMs={toast.ok ? 4000 : 8000}
          actions={[
            ...(toast.tools === undefined
              ? []
              : [{
                label: '查看工具',
                onClick: () => { setToolList({ slug: toast.slug ?? '', tools: toast.tools ?? [] }) },
              }]),
            { label: '关闭', onClick: () => { setToast(null) } },
          ]}
          onDone={() => { setToast(null) }}
        />
      )}

      {tab === 'team' ? (
        <TeamSection
          teams={state.teams ?? []}
          canCreate={!!state.decisions?.['team.create']?.allowed}
          canExport={!!state.decisions?.['team.export']?.allowed}
          canUse={onUseExpert !== undefined}
          expertOptions={(byKind.expert ?? [])
            .filter((entry) => entry.origin === 'local' && (entry.source?.ref ?? '') !== '')
            .map((entry) => ({ id: entry.source?.ref ?? '', name: entry.name }))}
          presetHealth={state.presetHealth}
          submit={postAction}
          onCreated={load}
          onUse={(presetId) => { void onUse(presetId) }}
          notify={(ok, text) => setNotice({ ok, text })}
        />
      ) : (
        <>
      <div className={css.toolbar}>
        <SegmentedControl id="office-console-view" value={view} options={VIEW_OPTIONS} label="市场 / 已安装" onChange={(v) => { setView(v); setNotice(null) }} />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="搜索名称 / 描述 / 标签"
          aria-label="搜索能力"
        />
        {categories.length > 0 ? (
          <div className={css.categories}>
            <Pill active={category === null} onClick={() => setCategory(null)}>全部</Pill>
            {categories.map((c) => (
              <Pill key={c} active={category === c} onClick={() => setCategory(c)}>{c}</Pill>
            ))}
          </div>
        ) : null}
        {(state.approvals ?? []).length > 0 ? (
          <Button variant="outline" size="sm" onClick={() => setApprovalOpen(true)}>
            待审批（{state.approvals?.length}）
          </Button>
        ) : null}
        {creatable ? (
          <div className={css.toolbarActions}>
            {active.kind === 'connector' ? (
              <Button variant="primary" size="sm" onClick={() => setConnectorDialog({ mode: 'create' })}>
                ＋ 新建连接器
              </Button>
            ) : (
              <>
                <Button variant="primary" size="sm" onClick={() => { if (active.kind === 'skill') setCreating(true); else setExpertDialog({ mode: 'create', key: Date.now() }) }}>
                  {active.kind === 'skill' ? '＋ 新建技能' : '＋ 新建专家'}
                </Button>
                <Button variant="outline" size="sm" onClick={() => setImporting(active.kind === 'skill' ? 'skill' : 'expert')}>
                  {active.kind === 'skill' ? '导入技能' : '导入专家'}
                </Button>
              </>
            )}
          </div>
        ) : null}
      </div>

      {active.kind === 'expert' ? (
        <p className={css.hint}>
          点「使用」会在新会话绑定该专家：新会话输入框上方会出现专家名，点它可随时切换。
        </p>
      ) : null}



      {list.length === 0 ? (
        <div className={css.empty}>{view === 'installed' ? `暂无已安装的${active.label}` : `暂无${active.label}`}</div>
      ) : (
        <div className={css.grid}>
          {list.map((entry) => {
            const enabled = !!state.enabled?.[entry.id]
            // 用「这张卡的主按钮实际会发的 action」查授权——飞书是 capability.toggle，
            // 本地技能/专家是各自的 remove，不能按 kind 粗判。
            const canAct = !!state.decisions?.[actionNameOf(entry, enabled)]?.allowed
            const exportKey = entry.kind === 'skill' ? 'skill.export' : 'expert.export'
            const canExport = entry.origin === 'local' && !!state.decisions?.[exportKey]?.allowed
            // 平台层连接器（有 source.ref）才给「配置」——用户自建的走新建那套流程
            const canConfigure = entry.kind === 'connector' && entry.origin !== 'local' && canConfigureConnector
            const canEdit = entry.kind === 'expert' && entry.origin === 'local' && !!state.decisions?.['expert.update']?.allowed
            const canEditSkill = entry.kind === 'skill' && entry.origin === 'local' && !!state.decisions?.['skill.update']?.allowed
            const canEditConnector = entry.kind === 'connector' && entry.origin === 'local' && !!state.decisions?.['connector.install']?.allowed
            const disabledSkill = entry.kind === 'skill' && (state.disabledSkills ?? []).includes(entry.id.replace(/^skill:/u, ''))
            const canTest = entry.kind === 'connector' && entry.source?.kind === 'mcp' && enabled
              && !!state.decisions?.['connector.test']?.allowed
            return (
              <EntryCard
                key={entry.id}
                entry={entry}
                enabled={enabled}
                canAct={canAct}
                canExport={canExport}
                canConfigure={canConfigure}
                canEdit={canEdit}
                canEditSkill={canEditSkill}
                canEditConnector={canEditConnector}
                canTest={canTest}
                pinned={prefs.pinned.includes(entry.id)}
                recent={prefs.recent.includes(entry.id)}
                presetStatus={presetStateOf(state.presetHealth, entry.source?.ref)}
                testResult={testResults[entry.source?.ref ?? entry.id.replace(/^connector:/u, '')]}
                health={state.connectorHealth?.[entry.source?.ref ?? entry.id.replace(/^connector:/u, '')]}
                disabledSkill={disabledSkill}
                onToggleSkill={(name, enabled) => { void onToggleSkill(name, enabled) }}
                onToggle={onToggle}
                onConnector={onConnector}
                onSkillRemove={onSkillRemove}
                onExpertRemove={onExpertRemove}
                onEdit={(entry) => { void onEditEntry(entry) }}
                onTest={(ref) => { void onTestConnector(ref) }}
                onUse={onUseExpert === undefined ? undefined : (presetId, entryId) => { void onUse(presetId, entryId) }}
                onPin={onPin}
                onDetail={(entry) => { void openDetail(entry) }}
                onExport={onExport}
                onConfigure={(id) => setConnectorDialog({ mode: 'configure', slug: id })}
              />
            )
          })}
        </div>
      )}
        </>
      )}

      <CreateSkillDialog open={creating} busy={busy} onClose={() => setCreating(false)} onSubmit={onCreateSkill} />
      {skillEdit === null ? null : (
        <CreateSkillDialog
          key={skillEdit.key}
          open
          mode="edit"
          initial={skillEdit.draft}
          busy={busy}
          onClose={() => setSkillEdit(null)}
          onSubmit={onUpdateSkill}
        />
      )}
      <Modal
        open={toolList !== null}
        title={toolList === null ? '' : `工具清单 · ${toolList.slug}（${toolList.tools.length} 个）`}
        closeLabel="关闭"
        className={css.dialog}
        contentClassName={css.dialogScroll}
        onClose={() => setToolList(null)}
        footer={<Button variant="outline" size="sm" onClick={() => setToolList(null)}>关闭</Button>}
      >
        {toolList === null ? null : (
          <div className={css.skillList}>
            {toolList.tools.length === 0
              ? <p className={css.muted}>该连接器没有返回工具</p>
              : toolList.tools.map((name) => (
                <div key={name} className={css.example}>
                  <span className={css.exampleText}>{name}</span>
                </div>
              ))}
          </div>
        )}
      </Modal>
      <Modal
        open={skillRemove !== null}
        title="删除技能"
        closeLabel="关闭"
        className={css.dialog}
        contentClassName={css.dialogScroll}
        onClose={() => setSkillRemove(null)}
        footer={(
          <>
            <Button variant="outline" size="sm" onClick={() => setSkillRemove(null)}>取消</Button>
            <Button variant="primary" size="sm" onClick={() => { void confirmRemoveSkill() }}>仍要删除</Button>
          </>
        )}
      >
        {skillRemove === null ? null : (
          <p>
            技能「{skillRemove.name}」正被 {skillRemove.experts.length} 个专家引用：
            {skillRemove.experts.map((expert) => expert.name).join('、')}。删除后这些专家将不再拥有该技能。
          </p>
        )}
      </Modal>
      <CreateExpertDialog
        key={expertDialog === null ? 'closed' : expertDialog.key}
        open={expertDialog !== null}
        mode={expertDialog?.mode ?? 'create'}
        initial={expertDialog?.draft}
        busy={busy}
        onClose={() => setExpertDialog(null)}
        onSubmit={onSaveExpert}
        skills={skillOptions}
      />
      <ImportDialog kind={importing ?? 'skill'} open={importing !== null} busy={busy} onClose={() => setImporting(null)} onImport={(bundle) => onImport(importing ?? 'skill', bundle)} />
      <ConnectorConfigDialog
        open={connectorDialog !== null}
        busy={busy}
        mode={connectorDialog?.mode ?? 'configure'}
        slug={connectorDialog?.slug}
        onClose={() => setConnectorDialog(null)}
        onDone={(message) => { setConnectorDialog(null); setNotice({ ok: true, text: message }); void load() }}
      />
      <ExpertDetailDialog
        open={detailEntry !== undefined}
        entry={detailEntry}
        pinned={detailEntry !== undefined && prefs.pinned.includes(detailEntry.id)}
        presetStatus={detailEntry === undefined
          ? { kind: 'missing' }
          : presetStateOf(state.presetHealth, detailEntry.source?.ref)}
        spec={detailSpec}
        onTogglePin={() => { if (detailEntry !== undefined) onPin(detailEntry.id) }}
        onUse={detailEntry?.kind === 'expert' && onUseExpert !== undefined
          && presetStateOf(state.presetHealth, detailEntry.source?.ref).kind === 'ok'
          ? () => {
              const entry = detailEntry
              setDetailEntry(undefined)
              setDetailSpec(undefined)
              void onUse(entry.source?.ref ?? entry.id.replace(/^expert:/u, ''), entry.id)
            }
          : undefined}
        onClose={() => { setDetailEntry(undefined); setDetailSpec(undefined) }}
      />
      <SkillDetailDialog
        open={skillDetail !== null}
        entry={skillDetail?.entry}
        spec={skillDetail?.spec}
        onClose={() => setSkillDetail(null)}
      />
      <ApprovalDialog
        open={approvalOpen}
        approvals={state.approvals ?? []}
        busy={busy}
        onApprove={(id) => { void onApprove(id) }}
        onReject={(id) => { void onReject(id) }}
        onClose={() => setApprovalOpen(false)}
      />
    </div>
  )
}
