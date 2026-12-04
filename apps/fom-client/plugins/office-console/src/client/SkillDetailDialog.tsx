/**
 * **技能详情弹窗**：名称 / 标识 / 说明 / 正文（只读预览），以及「复制正文」「复制技能名」。
 *
 * 本地技能走 `skill.export` 读正文；内置技能（随包）没有正文可导出，只展示目录元数据。
 */

import { useState } from 'react'
import { Button, Modal, Tag } from '@deepseek-ai/dsh-client-ui-primitives'
import type { CatalogEntry } from './catalog-view.ts'
import css from './ConsolePage.module.css'

/** 本地技能的可读内容（`skill.export` 的 bundle）。 */
export interface SkillDetailSpec {
  readonly slug: string
  readonly name: string
  readonly description: string
  readonly body: string
}

/**
 * 技能详情弹窗。
 * @param props.open - 是否显示。
 * @param props.entry - 技能目录条目。
 * @param props.spec - 本地技能正文；内置技能缺省。
 * @param props.onClose - 关闭。
 */
export function SkillDetailDialog({ open, entry, spec, onClose }: {
  open: boolean
  entry: CatalogEntry | undefined
  spec: SkillSpecLike | undefined
  onClose: () => void
}) {
  const [copied, setCopied] = useState<'body' | 'name' | null>(null)
  if (entry === undefined) return null
  const copy = (text: string, kind: 'body' | 'name'): void => {
    const done = (): void => setCopied(kind)
    const fallback = (): void => {
      try {
        const area = document.createElement('textarea')
        area.value = text
        area.style.position = 'fixed'
        area.style.opacity = '0'
        document.body.appendChild(area)
        area.select()
        document.execCommand('copy')
        document.body.removeChild(area)
        done()
      } catch { /* 复制失败不打断 */ }
    }
    if (navigator.clipboard?.writeText !== undefined) {
      void navigator.clipboard.writeText(text).then(done).catch(fallback)
    } else fallback()
  }
  const slug = spec?.slug ?? entry.id.replace(/^skill:/u, '')
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={entry.name}
      closeLabel="关闭"
      className={css.dialog}
      contentClassName={css.dialogScroll}
      footer={(
        <>
          <Button variant="outline" size="sm" onClick={onClose}>关闭</Button>
          {spec === undefined ? null : (
            <>
              <Button variant="outline" size="sm" onClick={() => copy(spec.name, 'name')}>
                {copied === 'name' ? '已复制' : '复制技能名'}
              </Button>
              <Button variant="primary" size="sm" onClick={() => copy(spec.body, 'body')}>
                {copied === 'body' ? '已复制正文' : '复制正文'}
              </Button>
            </>
          )}
        </>
      )}
    >
      <p className={css.desc}>{entry.description || spec?.description || '（无描述）'}</p>
      <div className={css.field}>
        <span className={css.fieldLabel}>标识</span>
        <span className={css.ref}>{slug}</span>
      </div>
      <div className={css.field}>
        <span className={css.fieldLabel}>来源</span>
        <span>{entry.origin === 'local' ? '本地自建' : '平台 / 随包'}</span>
      </div>
      {entry.category === undefined ? null : (
        <div className={css.field}>
          <span className={css.fieldLabel}>分类</span>
          <span>{entry.category}</span>
        </div>
      )}
      <div className={css.field}>
        <span className={css.fieldLabel}>版本</span>
        <span>{entry.version}</span>
      </div>
      {(entry.tags ?? []).length === 0 ? null : (
        <div className={css.field}>
          <span className={css.fieldLabel}>标签</span>
          <span>{entry.tags?.map((tag) => <Tag key={tag} tone="quiet">{tag}</Tag>)}</span>
        </div>
      )}
      {spec === undefined
        ? <p className={css.muted}>内置技能：正文随包提供，这里只展示元数据；调用时由内核按需加载。</p>
        : (
          <div className={css.field}>
            <span className={css.fieldLabel}>正文</span>
            <pre className={css.skillBody}>{spec.body}</pre>
          </div>
        )}
    </Modal>
  )
}

/** 与 `SkillDetailSpec` 同构（单独导出别名，避免调用方依赖具体字段）。 */
export type SkillSpecLike = SkillDetailSpec
