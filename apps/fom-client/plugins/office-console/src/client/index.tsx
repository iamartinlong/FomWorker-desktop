import type { Context as ClientContext } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-client-ui-renderer/client'
import type {} from '@deepseek-ai/dsh-client-ui-sidebar/client'
import type {} from '@deepseek-ai/dsh-client-ui-layout/client'
import type {} from '@deepseek-ai/dsh-client-ui-conversation/client'
import { ConsolePage } from './ConsolePage.tsx'
import { ComposerResources, type ComposerResource } from './ComposerResources.tsx'
import { InstallerSettingCard } from './InstallerSettingCard.tsx'
import { presetHealthOf, recentWorkspaceId } from './expert-use.ts'

/** 必需服务：UI 槽位注册表 + Remote 根与 agent preset 命名空间。 */
export const inject = ['slots', 'remote', 'remote.agentPresets']

/** 客户端 `workspaces` 服务的最小面。 */
interface WorkspacesLike {
  list: {
    getSnapshot: () => {
      items: readonly { workspaceId: string; sessionIds: readonly string[]; createdAt: string }[]
    }
  }
}

/** 客户端 `sessions` 服务的最小面。 */
interface SessionsLike {
  list: {
    getSnapshot: () => {
      byId: Readonly<Record<string, { updatedAt: number }>>
    }
  }
}

/** 客户端 `uiWorkspace` 服务的最小面。 */
interface UiWorkspaceLike {
  connectWorkspace: (workspaceId: string) => Promise<string>
  openSession: (sessionId: string) => void
}

/** 客户端 `remote` 服务的最小面（只取 agentPresets 的 list/select）。 */
interface RemoteLike {
  agentPresets: {
    list: () => Promise<
      | { ok: true; value: { presets: readonly { id: string; broken?: string }[] } }
      | { ok: false; error: { message?: string } }
    >
    select: (sessionId: string, presetId: string) => Promise<
      | { ok: true; value: string }
      | { ok: false; error: { message?: string } }
    >
  }
}

/** 侧栏图标：三类资源（技能/专家/连接器）—— 16×16 / 线宽 1.2 / 圆角（对齐 WorkBuddy）。 */
function ConsoleIcon() {
  const s = { stroke: 'currentColor', strokeWidth: 1.2, fill: 'none' } as const
  return (
    <svg width={16} height={16} viewBox="0 0 16 16" aria-hidden="true">
      <rect x={1.6} y={1.6} width={5.2} height={5.2} rx={1.6} {...s} />
      <rect x={9.2} y={1.6} width={5.2} height={5.2} rx={1.6} {...s} />
      <rect x={1.6} y={9.2} width={5.2} height={5.2} rx={1.6} {...s} />
      <circle cx={11.8} cy={11.8} r={2.6} {...s} />
    </svg>
  )
}

/**
 * 挂 office-console 控制台：`main` 面板（key `office-console`）+ `sidebar.panellist` 入口。
 * @param ctx - 客户端根上下文。
 */
export function apply(ctx: ClientContext): void {
  /**
   * 召唤专家：建/复用最近工作区的空白会话 → 绑定 preset → 打开会话。
   * 服务在点击时惰性取（控制台不因某个服务晚到而整块不激活）。
   * @param id - 专家 preset id（目录条目的 `source.ref`）。
   * @returns 给界面的提示。
   */
  const useExpert = async (id: string): Promise<{ ok: boolean; text: string }> => {
    const workspaces = ctx.get('workspaces') as WorkspacesLike | undefined
    const sessions = ctx.get('sessions') as SessionsLike | undefined
    const uiWorkspace = ctx.get('uiWorkspace') as UiWorkspaceLike | undefined
    const remote = (ctx as unknown as { remote?: RemoteLike }).remote
    if (workspaces === undefined || sessions === undefined || uiWorkspace === undefined || remote?.agentPresets === undefined) {
      return { ok: false, text: '会话服务未就绪，请稍后重试' }
    }
    const workspaceId = recentWorkspaceId(
      workspaces.list.getSnapshot().items,
      sessions.list.getSnapshot().byId,
    )
    if (workspaceId === undefined) return { ok: false, text: '请先选择一个工作区' }
    try {
      const sessionId = await uiWorkspace.connectWorkspace(workspaceId)
      const selected = await remote.agentPresets.select(sessionId, id)
      if (!selected.ok) return { ok: false, text: `专家当前不可用：${selected.error.message ?? '未知原因'}` }
      uiWorkspace.openSession(sessionId)
      return { ok: true, text: '已召唤专家，正在打开新会话' }
    } catch (error) {
      return { ok: false, text: `召唤失败：${String((error as Error)?.message ?? error)}` }
    }
  }

  /** 读 preset roster 的健康状态（供控制台标「不可用/未注册」）。 */
  const loadPresetHealth = async (): Promise<Record<string, string | null>> => {
    const remote = (ctx as unknown as { remote?: RemoteLike }).remote
    if (remote?.agentPresets === undefined) return {}
    try {
      const result = await remote.agentPresets.list()
      return result.ok ? presetHealthOf(result.value.presets) : {}
    } catch {
      return {}
    }
  }

  const ConsoleWithUse = () => <ConsolePage onUseExpert={useExpert} loadPresetHealth={loadPresetHealth} />
  ctx.slots.inject('main', () => ctx.slots.register({ name: 'main', key: 'office-console' }, ConsoleWithUse))
  ctx.slots.inject('sidebar.panellist', () =>
    ctx.slots.register({ name: 'sidebar.panellist', id: 'office-console', order: 98, label: () => '专家·技能·连接器' }, ConsoleIcon),
  )

  /** 会话内「＋ 资源」：目录里的技能。 */
  const loadComposerResources = async (): Promise<readonly ComposerResource[]> => {
    try {
      const response = await fetch('/office/catalog', { credentials: 'same-origin' })
      const body = await response.json() as { entries?: readonly { id: string; kind: string; name: string }[] }
      return (body.entries ?? [])
        .filter((entry) => entry.kind === 'skill')
        .map((entry) => ({ id: entry.id.replace(/^skill:/u, ''), name: entry.name }))
    } catch {
      return []
    }
  }

  ctx.slots.inject('conversation.composer.dock', () => ctx.slots.register({
    name: 'conversation.composer.dock',
    id: 'office-resources',
    order: 40,
    label: () => '添加资源',
    inject: () => ({ loadResources: loadComposerResources }),
  }, ComposerResources))
}
