/**
 * **专家详情弹窗**：能力说明、来源、preset id、标签，以及「置顶 / 使用」两个动作。
 *
 * 只展示目录里已有的**非机密**元数据；人设/工具明细在 delta 里，暂不展开。
 */

import { Button, Modal, Tag } from '@deepseek-ai/dsh-client-ui-primitives'
import type { CatalogEntry } from './catalog-view.ts'
import type { PresetState } from './expert-use.ts'
import css from './ConsolePage.module.css'

/**
 * 专家详情弹窗。
 * @param props.open - 是否显示。
 * @param props.entry - 专家目录条目；缺失时不渲染。
 * @param props.pinned - 是否已置顶。
 * @param props.onTogglePin - 切换置顶。
 * @param props.onUse - 召唤（平台专家未注册时由调用方传 undefined）。
 * @param props.onClose - 关闭。
 */
export function ExpertDetailDialog({ open, entry, pinned, presetStatus, onTogglePin, onUse, onClose }: {
  open: boolean
  entry: CatalogEntry | undefined
  pinned: boolean
  presetStatus: PresetState
  onTogglePin: () => void
  onUse: (() => void) | undefined
  onClose: () => void
}) {
  if (entry === undefined) return null
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={entry.name}
      closeLabel="关闭"
      className={css.dialog}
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
      {(entry.tags ?? []).length === 0 ? null : (
        <div className={css.field}>
          <span className={css.fieldLabel}>标签</span>
          <span>{entry.tags?.map((tag) => <Tag key={tag} tone="quiet">{tag}</Tag>)}</span>
        </div>
      )}
      <p className={css.muted}>会话中由专家的人设与方法处理任务；技能与连接器按需加载。</p>
    </Modal>
  )
}
