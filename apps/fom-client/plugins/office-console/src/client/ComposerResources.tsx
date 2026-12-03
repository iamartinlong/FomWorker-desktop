/**
 * **会话内「添加资源」**：输入框下方（`conversation.composer.dock`）的「＋ 资源」。
 *
 * 只做**技能插入**：把「使用技能：<名称>」插入当前草稿（`captureInsertion + insertText`，不覆盖已输入内容）。
 *
 * 为什么不含专家：内核的 preset 只能在**首轮之前**切换，而 `conversation.composer.dock` 只在
 * 已有会话内容时挂载 ⇒ dock 里选专家必然 `session already started`。专家入口仍走控制台「使用」与
 * hero 的模式 chip（已验证）。
 */

import { useEffect, useState } from 'react'
import { Button, Menu, type MenuEntry } from '@deepseek-ai/dsh-client-ui-primitives'
import type { PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots'
import type {} from '@deepseek-ai/dsh-client-ui-conversation/client'
import css from './ConsolePage.module.css'

/** 一条可插入的技能。 */
export interface ComposerResource {
  readonly id: string
  readonly name: string
}

/** 宿主注入面。 */
export interface ComposerResourcesFace {
  loadResources: () => Promise<readonly ComposerResource[]>
}

type Props = PropsRuntime<'conversation.composer.dock'> & ComposerResourcesFace

export function ComposerResources({ inputActions, loadResources }: Props) {
  const [open, setOpen] = useState(false)
  const [skills, setSkills] = useState<readonly ComposerResource[] | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  useEffect(() => {
    let alive = true
    void loadResources().then((next) => { if (alive) setSkills(next) }).catch(() => { if (alive) setSkills([]) })
    return () => { alive = false }
  }, [loadResources])
  const items: MenuEntry[] = (skills ?? []).map((skill) => ({ id: skill.id, label: skill.name }))
  const choose = (id: string): void => {
    setOpen(false)
    const skill = skills?.find((item) => item.id === id)
    if (skill === undefined) return
    const span = inputActions.captureInsertion()
    const text = `使用技能「${skill.name}」：`
    const inserted = inputActions.insertText(text, span)
    setMessage(inserted ? `已插入：${text}` : '插入失败：草稿已变化，请重试')
  }
  return (
    <span className={css.dockResources}>
      <Menu
        open={open}
        onClose={() => setOpen(false)}
        items={items}
        align="start"
        side="top"
        portal
        onSelect={choose}
        anchor={(
          <Button variant="ghost" size="sm" aria-label="添加资源" onClick={() => setOpen((value) => !value)}>
            ＋ 资源
          </Button>
        )}
      />
      {message === null ? null : <span className={css.dockMessage}>{message}</span>}
    </span>
  )
}
