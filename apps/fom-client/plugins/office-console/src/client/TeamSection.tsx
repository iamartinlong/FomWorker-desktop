/**
 * 控制台「专家团」面板（H1 列表/使用/删除/导出，H2 编辑/导入）。
 *
 * 一个团 = 团长 preset（id ＝ 团队 id）+ 若干角色（只影响派发提示词）。
 * 内核的 `subagent` 不支持给子代理选 preset ⇒ 角色差异落在提示词上，见 `office-experts/team.ts` 头注。
 *
 * 本组件只管**展示与表单**：读写都走 `submit`（`/api/office/console/action`），
 * 通过 `onCreated` 让外层重新拉状态。
 */

import { useState } from 'react'
import { Button, Input, Menu, Modal, Tag, type MenuEntry } from '@deepseek-ai/dsh-client-ui-primitives'
import { ImportDialog } from './dialogs.tsx'
import type { SubmitResult } from './dialogs.tsx'
import css from './ConsolePage.module.css'

/** 一只团队（`/office/console/state` 的 `teams`）。 */
export interface TeamView {
  readonly id: string
  readonly name: string
  readonly description: string
  readonly lead?: string
  readonly roles: readonly { readonly name: string; readonly persona?: string; readonly model?: string }[]
  readonly strategy: 'parallel' | 'sequential'
}

/** 一个角色草稿。 */
interface RoleDraft {
  name: string
  persona: string
}

export interface TeamSectionProps {
  teams: readonly TeamView[]
  canCreate: boolean
  canExport: boolean
  canUse: boolean
  /** 可当团长的本地专家（缺省＝纯基座 + 团队说明）。 */
  expertOptions: readonly { id: string; name: string }[]
  presetHealth?: Record<string, string | null>
  submit: (body: unknown) => Promise<{ status: number; payload: unknown }>
  onCreated: () => Promise<void>
  onUse: (presetId: string) => void
  notify: (ok: boolean, text: string) => void
}

const STRATEGY_LABEL: Record<TeamView['strategy'], string> = {
  parallel: '并行派发',
  sequential: '顺序派发',
}

const EMPTY_ROLES: RoleDraft[] = [{ name: '', persona: '' }]

/** 团长 preset 的健康标记（与专家卡同口径）。 */
function healthTag(team: TeamView, health?: Record<string, string | null>) {
  const state = health?.[team.id]
  if (state === undefined) return <Tag tone="quiet">未注册</Tag>
  if (state === null) return null
  return <Tag tone="danger">不可用</Tag>
}

/** 从 4xx/5xx 响应里取服务端原话（没有就退回状态码）。 */
function failureText(status: number, payload: unknown): string {
  const message = (payload as { message?: unknown } | null)?.message
  return typeof message === 'string' && message !== '' ? message : `HTTP ${status}`
}

export function TeamSection({
  teams, canCreate, canExport, canUse, expertOptions, presetHealth, submit, onCreated, onUse, notify,
}: TeamSectionProps) {
  const [form, setForm] = useState<{ mode: 'create' | 'edit'; teamId?: string } | null>(null)
  const [removing, setRemoving] = useState<TeamView | null>(null)
  const [importing, setImporting] = useState(false)
  const [detail, setDetail] = useState<TeamView | null>(null)
  const [busy, setBusy] = useState(false)
  const [menuFor, setMenuFor] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [id, setId] = useState('')
  const [description, setDescription] = useState('')
  const [lead, setLead] = useState('')
  const [strategy, setStrategy] = useState<TeamView['strategy']>('parallel')
  const [roles, setRoles] = useState<RoleDraft[]>(EMPTY_ROLES)
  const [error, setError] = useState<string | null>(null)

  const reset = (): void => {
    setForm(null); setName(''); setId(''); setDescription(''); setLead('')
    setStrategy('parallel'); setRoles(EMPTY_ROLES); setError(null)
  }

  const startCreate = (): void => {
    reset()
    setForm({ mode: 'create' })
  }

  const startEdit = (team: TeamView): void => {
    setName(team.name); setId(team.id); setDescription(team.description); setLead(team.lead ?? '')
    setStrategy(team.strategy)
    setRoles(team.roles.length === 0 ? EMPTY_ROLES : team.roles.map((role) => ({ name: role.name, persona: role.persona ?? '' })))
    setError(null)
    setForm({ mode: 'edit', teamId: team.id })
  }

  const editing = form?.mode === 'edit'

  const onSubmit = async (): Promise<void> => {
    const cleanRoles = roles.filter((role) => role.name.trim() !== '')
    if (name.trim() === '' || id.trim() === '') { setError('名称与标识都必填'); return }
    if (cleanRoles.length === 0) { setError('至少填一个角色'); return }
    setBusy(true); setError(null)
    const action = editing ? 'team.update' : 'team.create'
    try {
      const { status, payload } = await submit({
        action,
        payload: {
          id: editing ? form?.teamId ?? id.trim() : id.trim(),
          name: name.trim(),
          description: description.trim(),
          ...(lead === '' ? {} : { lead }),
          strategy,
          roles: cleanRoles.map((role) => ({ name: role.name.trim(), ...(role.persona.trim() === '' ? {} : { persona: role.persona.trim() }) })),
        },
      })
      if (status === 200) {
        await onCreated()
        reset()
        notify(true, editing ? `专家团「${name.trim()}」已更新` : `专家团「${name.trim()}」已创建`)
        return
      }
      setError(status === 202 ? '需要审批（服务端未批准）' : `${editing ? '更新' : '创建'}失败：${failureText(status, payload)}`)
    } finally {
      setBusy(false)
    }
  }

  const onRemove = async (): Promise<void> => {
    if (removing === null) return
    setBusy(true)
    try {
      const { status, payload } = await submit({ action: 'team.remove', payload: { id: removing.id } })
      if (status === 200) {
        await onCreated()
        notify(true, `专家团「${removing.name}」已删除`)
        setRemoving(null)
      } else {
        notify(false, `删除失败：${failureText(status, payload)}`)
      }
    } finally {
      setBusy(false)
    }
  }

  const onExport = async (team: TeamView): Promise<void> => {
    const { status, payload } = await submit({ action: 'team.export', payload: { id: team.id } })
    if (status !== 200) {
      notify(false, `导出失败：${failureText(status, payload)}`)
      return
    }
    const bundle = (payload as { value?: { bundle?: unknown } } | null)?.value?.bundle
    const fileName = `team-${team.id}.json`
    const url = URL.createObjectURL(new Blob([`${JSON.stringify(bundle, undefined, 2)}\n`], { type: 'application/json' }))
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = fileName
    anchor.click()
    URL.revokeObjectURL(url)
    notify(true, `已导出 ${fileName}`)
  }

  const onImport = async (bundle: unknown): Promise<SubmitResult> => {
    setBusy(true)
    try {
      const { status, payload } = await submit({ action: 'team.import', payload: { bundle } })
      if (status === 200) {
        await onCreated()
        setImporting(false)
        notify(true, '专家团已导入')
        return { ok: true, message: '已导入' }
      }
      return { ok: false, message: status === 202 ? '需要审批（服务端未批准）' : `导入失败：${failureText(status, payload)}` }
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <div className={css.toolbar}>
        <span className={css.muted}>一个团 = 团长 preset + 若干角色（角色只影响派发提示词，共用团长的工具与技能）；点「使用」新建会话，输入框上方会显示团名。</span>
        {canCreate ? (
          <div className={css.toolbarActions}>
            <Button variant="primary" size="sm" onClick={startCreate}>＋ 新建专家团</Button>
            <Button variant="outline" size="sm" onClick={() => setImporting(true)}>导入专家团</Button>
          </div>
        ) : null}
      </div>

      {teams.length === 0 ? (
        <div className={css.empty}>暂无专家团</div>
      ) : (
        <div className={css.grid}>
          {teams.map((team) => (
            <div key={team.id} className={css.settingsCard}>
              <div className={css.cardHead}>
                <span className={css.bubble}>{team.name.slice(0, 1)}</span>
                <div>
                  <div className={css.name}>{team.name}</div>
                  <div className={css.ref}>{team.id}</div>
                </div>
                {healthTag(team, presetHealth)}
              </div>
              <div className={css.desc}>{team.description || '（无描述）'}</div>
              <div className={css.muted}>
                {team.roles.length} 个角色 · {STRATEGY_LABEL[team.strategy]}
                {team.lead === undefined ? '' : ` · 团长：${team.lead}`}
              </div>
              <div className={css.actions}>
                {canUse ? (
                  <Button variant="primary" size="sm" title="用此专家团新建会话；输入框上方会显示团名" onClick={() => onUse(team.id)}>使用</Button>
                ) : null}
                <Button variant="outline" size="sm" onClick={() => setDetail(team)}>详情</Button>
                <Button variant="outline" size="sm" disabled={busy} onClick={() => startEdit(team)}>编辑</Button>
                <Button variant="outline" size="sm" disabled={busy} onClick={() => setRemoving(team)}>删除</Button>
                {canExport ? (
                  <Menu
                    open={menuFor === team.id}
                    onClose={() => setMenuFor(null)}
                    align="end"
                    items={[{ id: 'export', label: '导出' }] as MenuEntry[]}
                    onSelect={() => { setMenuFor(null); void onExport(team) }}
                    anchor={(
                      <Button variant="ghost" size="sm" aria-label="更多操作" onClick={() => setMenuFor(team.id)}>⋯</Button>
                    )}
                  />
                ) : null}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={form !== null}
        title={editing ? `编辑专家团「${name}」` : '新建专家团'}
        onClose={reset}
        className={css.dialog}
        contentClassName={css.dialogScroll}
        footer={(
          <>
            <Button variant="outline" size="sm" onClick={reset}>取消</Button>
            <Button variant="primary" size="sm" disabled={busy} onClick={() => { void onSubmit() }}>
              {editing ? '保存' : '创建'}
            </Button>
          </>
        )}
      >
        <div className={css.form}>
          <label className={css.field}>
            <span className={css.fieldLabel}>名称</span>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="如 周报运营团" />
          </label>
          <label className={css.field}>
            <span className={css.fieldLabel}>标识（小写字母/数字，用作 preset id）</span>
            <Input value={id} onChange={(e) => setId(e.target.value)} placeholder="如 weekly-ops" disabled={editing} />
          </label>
          <label className={css.field}>
            <span className={css.fieldLabel}>描述</span>
            <Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="一句话说明这个团做什么" />
          </label>
          <label className={css.field}>
            <span className={css.fieldLabel}>团长（缺省＝办公基座 + 团队说明）</span>
            <select className={css.select} value={lead} onChange={(e) => setLead(e.target.value)}>
              <option value="">（基座）</option>
              {expertOptions.map((option) => (
                <option key={option.id} value={option.id}>{option.name}</option>
              ))}
            </select>
          </label>
          <label className={css.field}>
            <span className={css.fieldLabel}>派发策略</span>
            <select className={css.select} value={strategy} onChange={(e) => setStrategy(e.target.value === 'sequential' ? 'sequential' : 'parallel')}>
              <option value="parallel">并行（更快；同时开多个子会话）</option>
              <option value="sequential">顺序（较慢；前一个结论喂给下一个）</option>
            </select>
          </label>
          <div className={css.field}>
            <span className={css.fieldLabel}>角色（最多 8 个）</span>
            {roles.map((role, index) => (
              <div key={index} className={css.fileRow}>
                <Input
                  value={role.name}
                  onChange={(e) => setRoles((current) => current.map((item, i) => (i === index ? { ...item, name: e.target.value } : item)))}
                  placeholder="角色名，如 数据分析"
                />
                <Input
                  value={role.persona}
                  onChange={(e) => setRoles((current) => current.map((item, i) => (i === index ? { ...item, persona: e.target.value } : item)))}
                  placeholder="职责与输出要求"
                />
                {roles.length > 1 ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setRoles((current) => current.filter((_, i) => i !== index))}
                  >移除</Button>
                ) : null}
              </div>
            ))}
            {roles.length < 8 ? (
              <Button variant="outline" size="sm" onClick={() => setRoles((current) => [...current, { name: '', persona: '' }])}>＋ 添加角色</Button>
            ) : null}
            <p className={css.hint}>
              成本：每个角色会开一次子会话（独立计费）。实测一次团队回合约 30–60K tok，按角色数增长；角色越多越慢。
            </p>
          </div>
          <p className={css.hint}>编辑只影响新会话：已开始的会话沿用创建时绑定的团长说明（内核 preset 不可中途切换）。</p>
          {error === null ? null : <p className={css.fieldError}>{error}</p>}
        </div>
      </Modal>

      <Modal
        open={removing !== null}
        title="删除专家团"
        onClose={() => setRemoving(null)}
        className={css.dialog}
        contentClassName={css.dialogScroll}
        footer={(
          <>
            <Button variant="outline" size="sm" onClick={() => setRemoving(null)}>取消</Button>
            <Button variant="primary" size="sm" disabled={busy} onClick={() => { void onRemove() }}>确认删除</Button>
          </>
        )}
      >
        <p>确定删除专家团「{removing?.name}」吗？删除后团长 preset 会一并注销，已开始的会话不受影响。</p>
      </Modal>

      <ImportDialog
        kind="team"
        open={importing}
        busy={busy}
        onClose={() => setImporting(false)}
        onImport={onImport}
      />

      <Modal
        open={detail !== null}
        title={detail === null ? '' : `专家团「${detail.name}」`}
        onClose={() => setDetail(null)}
        className={css.dialog}
        contentClassName={css.dialogScroll}
        footer={<Button variant="outline" size="sm" onClick={() => setDetail(null)}>关闭</Button>}
      >
        {detail === null ? null : (
          <div className={css.kv}>
            <div className={css.kvRow}><span>标识</span><span>{detail.id}</span></div>
            <div className={css.kvRow}><span>描述</span><span>{detail.description || '（无描述）'}</span></div>
            <div className={css.kvRow}><span>团长</span><span>{detail.lead === undefined ? '办公基座 + 团队说明' : detail.lead}</span></div>
            <div className={css.kvRow}><span>策略</span><span>{STRATEGY_LABEL[detail.strategy]}</span></div>
            <div className={css.kvRow}><span>成本</span><span>约 {detail.roles.length} 次子会话（实测一次回合约 30–60K tok）</span></div>
            <div className={css.skillList}>
              {detail.roles.map((role) => (
                <div key={role.name} className={css.example}>
                  <span className={css.exampleText}>{role.name}</span>
                  <span className={css.muted}>{role.persona ?? '（按团队目标自行发挥）'}{role.model === undefined ? '' : ` · ${role.model}`}</span>
                </div>
              ))}
            </div>
            <p className={css.hint}>子代理共用团长的工具与技能；角色差异只体现在派发提示词里。点「使用」新建会话后，输入框上方会显示团名。</p>
          </div>
        )}
      </Modal>
    </>
  )
}
