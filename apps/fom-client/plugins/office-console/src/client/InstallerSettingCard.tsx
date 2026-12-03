/**
 * **设置 → 插件**里的「连接器装卸」卡片：owner 开关，写 profile patch 的
 * `enableInstaller`，保存后需重启应用生效。
 *
 * 数据自取（与 ConsolePage 同口径）：`GET/POST /api/office/console/installer`；
 * 组件只做本卡片的一次性本地状态，不引第三方订阅。
 */

import { useEffect, useState } from 'react'
import { Switch, Tag } from '@deepseek-ai/dsh-client-ui-primitives'
import css from './ConsolePage.module.css'

interface InstallerState {
  readonly enabled: boolean
  readonly configured: boolean
  readonly restartRequired: boolean
  readonly writable: boolean
}

const ROUTE = '/office/console/state'
const ACTION_ROUTE = '/api/office/console/action'

export function InstallerSettingCard() {
  const [state, setState] = useState<InstallerState | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const load = async (): Promise<void> => {
    try {
      const res = await fetch(ROUTE, { credentials: 'same-origin' })
      const body = await res.json() as { installer?: Omit<InstallerState, 'writable'>; operatorRole?: string; message?: string }
      if (!res.ok) throw new Error(body.message ?? `HTTP ${res.status}`)
      if (body.installer === undefined) throw new Error('当前版本未提供装卸开关状态')
      setState({ ...body.installer, writable: body.operatorRole === 'owner' })
    } catch (error_) {
      setError(`读取设置失败：${String((error_ as Error)?.message ?? error_)}`)
    }
  }
  useEffect(() => { void load() }, [])
  const save = async (next: boolean): Promise<void> => {
    setBusy(true)
    setError(null)
    try {
      const res = await fetch(ACTION_ROUTE, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ action: 'installer.set', payload: { enabled: next } }),
      })
      const body = await res.json() as { status?: string; value?: { installer?: { enabled: boolean } }; message?: string; reason?: string }
      if (!res.ok || body.status !== 'done') {
        throw new Error(body.message ?? body.reason ?? `HTTP ${res.status}`)
      }
      await load()
    } catch (error_) {
      setError(`保存失败：${String((error_ as Error)?.message ?? error_)}`)
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className={css.settingsCard}>
      <div className={css.settingsTitle}>连接器装卸</div>
      <p className={css.settingsText}>
        允许在控制台安装 / 卸载 MCP 连接器（安装与卸载仍需审批）。默认关闭。
      </p>
      <p className={css.settingsRisk}>
        开启后，owner 权限可在本机安装第三方插件，等价于 root 能力；请只安装可信来源。
      </p>
      {state === null
        ? <p className={css.settingsText}>{error ?? '读取中…'}</p>
        : (
          <>
            <div className={css.settingsRow}>
              <Switch
                checked={state.configured}
                disabled={busy || !state.writable}
                label="允许装卸连接器"
                onChange={(next) => { void save(next) }}
              />
              {state.restartRequired
                ? <Tag tone="warning">已保存，重启应用后生效</Tag>
                : <Tag tone="success">已生效</Tag>}
            </div>
            {state.writable ? null : <p className={css.settingsText}>只有 owner 可以修改该开关。</p>}
            {state.restartRequired ? (
              <p className={css.settingsText}>
                当前运行值：{state.enabled ? '已开启' : '已关闭'}；配置文件：{state.configured ? '开启' : '关闭'}。
              </p>
            ) : null}
          </>
        )}
      {error === null ? null : <p className={css.settingsRisk}>{error}</p>}
    </div>
  )
}
