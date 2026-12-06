/**
 * **专家详情弹窗**：能力说明、来源、preset id、标签、依赖与示例提示词，
 * 以及「置顶 / 使用」两个动作。
 *
 * 只展示目录元数据与**本地 delta**（人设/技能/示例）；平台专家未注册时不读 delta。
 */

import { useState } from 'react'
import { Button, Modal, Tag } from '@deepseek-ai/dsh-client-ui-primitives'
import type { CatalogEntry } from './catalog-view.ts'
import type { PresetState } from './expert-use.ts'
import css from './ConsolePage.module.css'

/** 本地专家的完整定义（按需读取；缺失时只展示目录元数据）。 */
export interface ExpertDetailSpec {
  readonly skills?: readonly string[]
  readonly examples?: readonly string[]
  readonly tools?: { readonly enable?: readonly string[] }
}

export function ExpertDetailDialog({ open, entry, pinned, presetStatus, spec, onTogglePin, onUse, onClose }: {
  open: boolean
  entry: CatalogEntry | undefined
  pinned: boolean
  presetStatus: PresetState
  /** 本地 delta 的完整定义；平台/读取失败时缺省。 */
  spec?: ExpertDetailSpec
  onTogglePin: () => void
  onUse: (() => void) | undefined
  onClose: () => void
}) {
  const [copied, setCopied] = useState<{ index: number; ok: boolean } | null>(null)
  if (entry === undefined) return null
  const skills = spec?.skills ?? []
  const examples = spec?.examples ?? []
  const advanced = (spec?.tools?.enable ?? []).filter((id) => id === 'plan-mode' || id === 'tool-subagent')
  /**
   * 复制示例：优先 `navigator.clipboard`，失败回退到隐藏 textarea + `execCommand`
   * （打包环境里偶发剪贴板权限/焦点问题，回退能保证按钮有真实反馈）。
   */
  const copy = (text: string, index: number): void => {
    const done = (ok: boolean): void => setCopied({ index, ok })
    const fallback = (): void => {
      try {
        const area = document.createElement('textarea')
        area.value = text
        area.style.position = 'fixed'
        area.style.opacity = '0'
        document.body.appendChild(area)
        area.select()
        const ok = document.execCommand('copy')
        document.body.removeChild(area)
        done(ok)
      } catch {
        done(false)
      }
    }
    if (navigator.clipboard?.writeText !== undefined) {
      void navigator.clipboard.writeText(text).then(() => done(true)).catch(fallback)
    } else {
      fallback()
    }
  }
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
          <Button variant="outline" size="sm" onClick={onTogglePin}>{pinned ? '取消置顶' : '置顶'}</Button>
          {onUse === undefined ? null : <Button variant="primary" size="sm" onClick={onUse}>使用此专家</Button>}
        </>
      )}
    >
      <p className={css.desc}>{entry.description || '（无描述）'}</p>
      <div className={css.field}>
        <span className={css.fieldLabel}>来源</span>
        <span>{entry.origin === 'local' ? '本地自建' : '平台'}</span>
      </div>
      <div className={css.field}>
        <span className={css.fieldLabel}>预设 id</span>
        <span className={css.ref}>{entry.source?.ref ?? entry.id}</span>
      </div>
      <div className={css.field}>
        <span className={css.fieldLabel}>状态</span>
        <span>{presetStatus.kind === 'ok'
          ? '可用'
          : presetStatus.kind === 'broken'
            ? `加载失败：${presetStatus.reason}`
            : '未注册（平台专家尚未注册为 preset）'}</span>
      </div>
      {entry.category === undefined ? null : (
        <div className={css.field}>
          <span className={css.fieldLabel}>分类</span>
          <span>{entry.category}</span>
        </div>
      )}
      {entry.version === undefined ? null : (
        <div className={css.field}>
          <span className={css.fieldLabel}>版本</span>
          <span>{entry.version}</span>
        </div>
      )}
      {spec === undefined ? null : (
        <>
          <div className={css.field}>
            <span className={css.fieldLabel}>技能</span>
            <span>{skills.length === 0
              ? '全部技能'
              : skills.map((skill) => <Tag key={skill} tone="quiet">{skill}</Tag>)}</span>
          </div>
          <div className={css.field}>
            <span className={css.fieldLabel}>高级能力</span>
            <span>{advanced.length === 0
              ? '无'
              : advanced.map((id) => <Tag key={id} tone="quiet">{id === 'plan-mode' ? '规划模式' : '子代理委派'}</Tag>)}</span>
          </div>
          {examples.length === 0 ? null : (
            <div className={css.field}>
              <span className={css.fieldLabel}>示例</span>
              <span className={css.examples}>
                {examples.map((example, index) => (
                  <span key={`${index}-${example}`} className={css.example}>
                    <span className={css.exampleText}>{example}</span>
                    <Button variant="ghost" size="sm" onClick={() => copy(example, index)}>
                      {copied?.index === index ? (copied.ok ? '已复制' : '复制失败') : '复制'}
                    </Button>
                  </span>
                ))}
              </span>
            </div>
          )}
        </>
      )}
      {(entry.tags ?? []).length === 0 ? null : (
        <div className={css.field}>
          <span className={css.fieldLabel}>标签</span>
          <span>{entry.tags?.map((tag) => <Tag key={tag} tone="quiet">{tag}</Tag>)}</span>
        </div>
      )}
      <p className={css.muted}>
        点「使用此专家」会新建会话并绑定它：输入框上方出现专家名，点它可随时切换；
        已开始的会话不能中途换专家（内核限制）。
      </p>
    </Modal>
  )
}
