/**
 * 控制台的三个**对话框**（`ui-primitives` 的 `Modal`）：新建技能 / 新建专家 / 导入（技能或专家）。
 *
 * 口径（见 `前端技术栈与页面实现规范v0.1` §3.9/§3.10）：工具栏行只留**操作按钮**，表单进**对话框**；
 * **关了就卸载**；字段**标签式**（label 在上，placeholder 只留示例）；**提交前做前端必填/格式校验**
 * （`validate.ts`）——不把坏输入打到后端；宿主的**权威**校验失败（400）**显示在对话框里**，不落页面通知。
 */

import { useRef, useState } from 'react'
import { Button, Checkbox, Input, Modal, Tag } from '@deepseek-ai/dsh-client-ui-primitives'
import { Textarea } from '@fominfo/dsh-ui'
import { checkImportFile, type ImportCheck, type ImportKind } from './import-check.ts'
import { skillRefOf } from './catalog-view.ts'
import { EXPERT_TEMPLATES, applyTemplate } from './expert-templates.ts'
import { hasErrors, validateExpertDraft, validateSkillDraft, type ExpertDraft, type FieldErrors, type SkillDraft } from './validate.ts'
import css from './ConsolePage.module.css'

export type { ExpertDraft, SkillDraft } from './validate.ts'

/** 提交结果（宿主的权威校验 / 写入结果）。 */
export interface SubmitResult {
  readonly ok: boolean
  readonly message: string
}

const EMPTY_SKILL: SkillDraft = { slug: '', name: '', description: '', body: '' }
const EMPTY_EXPERT: ExpertDraft = { id: '', name: '', description: '', personaPrefix: '', planMode: false, subagent: false, skills: [], useNow: false }

/** 标签式字段（label 在上、错误在下）。 */
function Field({ label, error, children }: { label: string; error?: string | undefined; children: React.ReactNode }) {
  return (
    <label className={css.field}>
      <span className={css.fieldLabel}>{label}</span>
      {children}
      {error !== undefined ? <span className={css.fieldError}>{error}</span> : null}
    </label>
  )
}

/** 新建 / 编辑技能对话框（`mode='edit'` 时 slug 只读）。 */
export function CreateSkillDialog({ open, busy, onClose, onSubmit, mode = 'create', initial }: {
  open: boolean
  busy: boolean
  onClose: () => void
  onSubmit: (draft: SkillDraft) => Promise<SubmitResult>
  mode?: 'create' | 'edit'
  initial?: SkillDraft
}) {
  const start = initial ?? EMPTY_SKILL
  const [draft, setDraft] = useState<SkillDraft>(start)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [server, setServer] = useState<SubmitResult | null>(null)
  const editing = mode === 'edit'
  const close = (): void => {
    setDraft(start)
    setErrors({})
    setServer(null)
    onClose()
  }
  const submit = (): void => {
    setServer(null)
    const found = validateSkillDraft(draft)
    setErrors(found)
    if (hasErrors(found)) return
    void onSubmit(draft).then((result) => {
      if (!result.ok) setServer(result)
    })
  }
  return (
    <Modal
      open={open}
      onClose={close}
      title={editing ? '编辑技能' : '新建技能'}
      closeLabel="关闭"
      className={css.dialog}
      contentClassName={css.dialogScroll}
      footer={(
        <>
          <Button variant="outline" onClick={close}>取消</Button>
          <Button variant="primary" disabled={busy} onClick={submit}>
            {busy ? (editing ? '保存中…' : '创建中…') : (editing ? '保存' : '创建')}
          </Button>
        </>
      )}
    >
      <div className={css.form}>
        <Field label="标识 slug（小写字母/数字开头，可含 . _ -）" error={errors.slug}>
          <Input data-modal-autofocus placeholder="例：meeting-minutes" value={draft.slug} disabled={editing} onChange={(e) => setDraft({ ...draft, slug: e.target.value })} />
        </Field>
        <Field label="名称" error={errors.name}>
          <Input placeholder="例：会议纪要分发" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
        </Field>
        <Field label="一句话说明（可选）">
          <Input placeholder="例：把会议记录整理成结构化纪要" value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} />
        </Field>
        <Field label="技能正文（SKILL.md 指令）" error={errors.body}>
          <Textarea placeholder="给模型的指令正文…" value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} rows={8} />
        </Field>
        {server !== null && !server.ok ? <Tag tone="danger">{server.message}</Tag> : null}
      </div>
    </Modal>
  )
}

/** 新建 / 编辑专家对话框。 */
export function CreateExpertDialog({ open, busy, onClose, onSubmit, skills, mode = 'create', initial }: {
  open: boolean
  busy: boolean
  onClose: () => void
  onSubmit: (draft: ExpertDraft) => Promise<SubmitResult>
  /** 可勾选的技能（id 形如 `skill:<name>`，name 是显示名）。 */
  skills: readonly { id: string; name: string }[]
  /** `create`（默认）或 `edit`（id 不可改、无模板行、无「创建后直接使用」）。 */
  mode?: 'create' | 'edit'
  /** 编辑时的预填草稿（调用方用 `key` 保证每次打开重新挂载）。 */
  initial?: ExpertDraft
}) {
  const [draft, setDraft] = useState<ExpertDraft>(initial ?? EMPTY_EXPERT)
  const [examplesText, setExamplesText] = useState((initial?.examples ?? []).join('\n'))
  const [errors, setErrors] = useState<FieldErrors>({})
  const [server, setServer] = useState<SubmitResult | null>(null)
  const editing = mode === 'edit'
  const close = (): void => {
    setDraft(initial ?? EMPTY_EXPERT)
    setExamplesText((initial?.examples ?? []).join('\n'))
    setErrors({})
    setServer(null)
    onClose()
  }
  const submit = (): void => {
    setServer(null)
    const found = validateExpertDraft(draft)
    setErrors(found)
    if (hasErrors(found)) return
    // 示例按行拆（去空行）；空数组 = 不落该字段。
    const examples = examplesText.split('\n').map((line) => line.trim()).filter((line) => line !== '')
    void onSubmit({ ...draft, examples }).then((result) => {
      if (!result.ok) setServer(result)
    })
  }
  const useTemplate = (template: (typeof EXPERT_TEMPLATES)[number]): void => {
    const next = applyTemplate(template, draft)
    // 只保留目录里真实存在的技能，避免模板与已装技能漂移。
    const available = new Set(skills.map((skill) => skillRefOf(skill.id)))
    setDraft({ ...next, skills: (next.skills ?? []).filter((ref) => available.has(ref)) })
    // 示例是独立 textarea 状态，模板套用时必须一起同步（否则模板示例会丢）。
    setExamplesText((next.examples ?? []).join('\n'))
  }
  return (
    <Modal
      open={open}
      onClose={close}
      title={editing ? '编辑专家' : '新建专家'}
      closeLabel="关闭"
      className={css.dialog}
      contentClassName={css.dialogScroll}
      footer={(
        <>
          <Button variant="outline" onClick={close}>取消</Button>
          <Button variant="primary" disabled={busy} onClick={submit}>
            {busy ? (editing ? '保存中…' : '创建中…') : (editing ? '保存' : '创建')}
          </Button>
        </>
      )}
    >
      <div className={css.form}>
        {editing ? null : (
          <div className={css.templates}>
            <span className={css.hint}>从模板开始：</span>
            {EXPERT_TEMPLATES.map((template) => (
              <Button key={template.id} variant="outline" size="sm" onClick={() => useTemplate(template)}>
                {template.name}
              </Button>
            ))}
          </div>
        )}
        <Field label="标识 id（小写字母/数字开头，可含 . _ -）" error={errors.id}>
          <Input
            data-modal-autofocus
            disabled={editing}
            placeholder="例：contract-reviewer"
            value={draft.id}
            onChange={(e) => setDraft({ ...draft, id: e.target.value })}
          />
        </Field>
        <Field label="名称" error={errors.name}>
          <Input placeholder="例：合同审阅官" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
        </Field>
        <Field label="一句话说明（可选）">
          <Input placeholder="例：逐条比对合同条款与法务红线" value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} />
        </Field>
        <Field label="人设（可选：是谁 + 什么背景 + 擅长什么）">
          <Input placeholder="例：你是资深法务，擅长合同风险识别" value={draft.personaPrefix} onChange={(e) => setDraft({ ...draft, personaPrefix: e.target.value })} />
        </Field>
        <Checkbox checked={draft.planMode} label="开启「规划模式」（plan-mode）" onChange={(next) => setDraft({ ...draft, planMode: next })} />
        <Checkbox checked={draft.subagent} label="开启「子代理委派」（tool-subagent）" onChange={(next) => setDraft({ ...draft, subagent: next })} />
        <Field label="限定技能（可选；不勾＝该专家可用全部技能）">
          <div className={css.skillList}>
            {skills.length === 0
              ? <span className={css.hint}>暂无可选技能（先安装或新建技能）</span>
              : skills.map((skill) => {
                  const ref = skillRefOf(skill.id)
                  const checked = (draft.skills ?? []).includes(ref)
                  return (
                    <Checkbox
                      key={skill.id}
                      checked={checked}
                      label={skill.name}
                      onChange={(next) => {
                        const current = draft.skills ?? []
                        setDraft({
                          ...draft,
                          skills: next ? [...current, ref] : current.filter((item) => item !== ref),
                        })
                      }}
                    />
                  )
                })}
          </div>
          <span className={css.hint}>只影响本产品技能（会议纪要 / 周报 / 自建）；Word / Excel / PPT 等内核技能始终可用。</span>
        </Field>
        <Field label="示例提示词（每行一条，可选）">
          <Textarea
            placeholder={'例：帮我审这份合同，标出对我不利的条款\n例：这份 NDA 有哪些风险点？'}
            value={examplesText}
            onChange={(e) => setExamplesText(e.target.value)}
            rows={3}
          />
        </Field>
        {editing ? null : (
          <Checkbox checked={draft.useNow === true} label="创建后直接使用该专家（新开一个会话）" onChange={(next) => setDraft({ ...draft, useNow: next })} />
        )}
        <span className={css.hint}>提示：也可以直接在对话里说「帮我创建一个专家」，由 AI 引导创建。</span>
        {server !== null && !server.ok ? <Tag tone="danger">{server.message}</Tag> : null}
      </div>
    </Modal>
  )
}

/** 导入对话框（技能 / 专家）：格式说明 + 选文件 + 浅检结果 + 宿主结果。 */
export function ImportDialog({ kind, open, busy, onClose, onImport }: {
  kind: ImportKind
  open: boolean
  busy: boolean
  onClose: () => void
  onImport: (bundle: unknown) => Promise<SubmitResult>
}) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<{ name: string; size: number } | null>(null)
  const [check, setCheck] = useState<ImportCheck | null>(null)
  const [bundle, setBundle] = useState<unknown>(null)
  const [server, setServer] = useState<SubmitResult | null>(null)

  const close = (): void => {
    setFile(null)
    setCheck(null)
    setBundle(null)
    setServer(null)
    onClose()
  }
  const pick = (chosen: File): void => {
    setServer(null)
    setFile({ name: chosen.name, size: chosen.size })
    void chosen.text().then((text) => {
      const result = checkImportFile(kind, text)
      setCheck(result)
      try {
        setBundle(result.ok ? JSON.parse(text) : null)
      } catch {
        setBundle(null)
      }
    }).catch(() => {
      setCheck({ ok: false, message: '读取文件失败' })
      setBundle(null)
    })
  }

  const meta: Record<ImportKind, { label: string; kind: string; fields: string }> = {
    skill: { label: '技能', kind: 'fom-skill', fields: 'slug / name / body' },
    expert: { label: '专家', kind: 'fom-expert', fields: 'id / name' },
    team: { label: '专家团', kind: 'fom-team', fields: 'team.id / team.name / team.roles' },
  }
  const { label, kind: expectedKind, fields } = meta[kind]

  return (
    <Modal
      open={open}
      onClose={close}
      title={`导入${label}`}
      closeLabel="关闭"
      className={css.dialog}
      contentClassName={css.dialogScroll}
      footer={(
        <>
          <Button variant="outline" onClick={close}>取消</Button>
          <Button
            variant="primary"
            disabled={busy || check?.ok !== true}
            onClick={() => {
              void onImport(bundle).then((result) => {
                setServer(result)
              })
            }}
          >
            {busy ? '导入中…' : '导入'}
          </Button>
        </>
      )}
    >
      <div className={css.form}>
        <p className={css.hint}>
          {`格式：单文件 JSON —— kind 为 ${expectedKind}、version 为 1，必备字段 ${fields}。`}
        </p>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={(e) => {
            const chosen = e.target.files?.[0]
            if (chosen !== undefined) pick(chosen)
            e.target.value = ''
          }}
        />
        <div className={css.fileRow}>
          <Button variant="outline" size="sm" onClick={() => fileRef.current?.click()}>选择文件…</Button>
          <span className={css.fileName}>{file === null ? '未选择文件' : `${file.name}（${file.size} B）`}</span>
        </div>
        {check !== null ? <Tag tone={check.ok ? 'success' : 'danger'}>{check.message}</Tag> : null}
        {server !== null && !server.ok ? <Tag tone="danger">{server.message}</Tag> : null}
      </div>
    </Modal>
  )
}
