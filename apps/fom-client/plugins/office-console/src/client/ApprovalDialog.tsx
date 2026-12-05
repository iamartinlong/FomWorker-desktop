/**
 * **待审批弹窗**：控制台写到高危动作（如连接器装卸）时自动弹出，一次处理一条。
 *
 * 为什么用弹窗而不是平铺：平铺会把列表整体往下挤、且没有「必须处理」的焦点。
 * 批准后由调用方**自动带 `approvalId` 重试原操作**（见 `ConsolePage.onApprove`）；拒绝则丢弃。
 * 关掉弹窗不丢审批——工具栏保留「待审批（N）」入口可再打开。
 */

import { Button, Modal } from '@deepseek-ai/dsh-client-ui-primitives'
import css from './ConsolePage.module.css'

/** 一条待审批（只含非机密字段）。 */
export interface PendingApproval {
  readonly id: string
  readonly action: string
  readonly status?: string
}

/** 待审批动作的中文名。 */
const ACTION_LABELS: Record<string, string> = {
  'connector.install': '安装连接器',
  'connector.remove': '卸载连接器',
}

/**
 * 待审批弹窗。
 * @param props.open - 是否显示。
 * @param props.approvals - 待审批列表（只显示第一条；处理完自动显示下一条）。
 * @param props.busy - 正在批准/拒绝（按钮置灰）。
 * @param props.onApprove - 批准并执行。
 * @param props.onReject - 拒绝。
 * @param props.onClose - 稍后处理。
 */
export function ApprovalDialog({ open, approvals, busy, onApprove, onReject, onClose }: {
  open: boolean
  approvals: readonly PendingApproval[]
  busy: boolean
  onApprove: (id: string) => void
  onReject: (id: string) => void
  onClose: () => void
}) {
  const current = approvals[0]
  if (current === undefined) return null
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="待审批"
      closeLabel="关闭"
      className={css.dialog}
      contentClassName={css.dialogScroll}
      footer={(
        <>
          <Button variant="outline" size="sm" onClick={onClose} disabled={busy}>稍后</Button>
          <Button variant="outline" size="sm" onClick={() => onReject(current.id)} disabled={busy}>拒绝</Button>
          <Button variant="primary" size="sm" onClick={() => onApprove(current.id)} disabled={busy}>批准并执行</Button>
        </>
      )}
    >
      <div className={css.field}>
        <span className={css.fieldLabel}>待审批操作</span>
        <span>{ACTION_LABELS[current.action] ?? current.action}</span>
      </div>
      <p className={css.desc}>批准后会立即重试该操作；拒绝则丢弃。装卸连接器等价于 root 操作。</p>
      {approvals.length > 1 ? (
        <p className={css.muted}>还有 {approvals.length - 1} 条待审批，处理完这条会继续显示。</p>
      ) : null}
    </Modal>
  )
}
