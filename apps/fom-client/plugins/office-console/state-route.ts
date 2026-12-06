/**
 * `office-console` 的**状态读端点**：`GET /office/console/state` 返回各能力的启用态（`CapabilityStore`）。
 * 只吐**非机密**的启用位，供浏览器端展示「已启用/已禁用」。
 *
 * 传输用 `ctx.webServer`（只读，非机密）——与目录路由同源；写才走认证 Fetch 路由。
 */

import type { IncomingMessage, ServerResponse } from 'node:http'
import type { CapabilityStore } from './executor.ts'
import type { ApprovalStore } from './approvals.ts'
import type { OfficeRole } from '../office-authz/roles.ts'
import type { TeamSpec } from '../office-experts/team.ts'
import type { ConnectorHealth } from './connector-health.ts'

/** 状态读路由路径。 */
export const STATE_ROUTE = '/office/console/state'

function json(response: ServerResponse, status: number, body: unknown): void {
  response.writeHead(status, { 'content-type': 'application/json; charset=utf-8' })
  response.end(JSON.stringify(body))
}

/**
 * 造状态读端点的处理函数（与接线拆开，便于单测）。
 * @param store - 能力启用态存储。
 * @param operatorRole - **服务端**认定的操作者角色（前端据此渲染）。
 * @param approvals - 审批存储（可选）；给了就一并返回 **pending** 审批供界面批准/拒绝。
 * @param installerEnabled - 连接器装卸是否真的启用（`enableInstaller`）；给界面判断 dry-run。
 * @param sync - 读之前补入目录里新出现的条目（用户新建专家/技能后立即可见），可选。
 * @param installerState - 装卸开关的配置值与是否需重启（读 patch）；缺省不返回该字段。
 * @param teams - 专家团列表（现读）；缺省回空数组。
 * @param connectorHealth - 连接器健康快照（现读）；缺省回空对象。
 * @param disabledSkills - 停用的技能名（现读）；缺省回空数组。
 * @returns 处理函数：`GET` 返回 `{ operatorRole, capabilities, approvals, installerEnabled, installer?, teams, connectorHealth, disabledSkills }`；其余方法 405。
 */
export function createStateHandler(
  store: CapabilityStore,
  operatorRole: OfficeRole,
  approvals?: ApprovalStore,
  installerEnabled = false,
  sync?: () => void,
  installerState?: () => { configured: boolean; restartRequired: boolean },
  teams?: () => readonly TeamSpec[],
  connectorHealth?: () => Record<string, ConnectorHealth>,
  disabledSkills?: () => readonly string[],
): (request: IncomingMessage, response: ServerResponse) => void {
  return (request, response) => {
    if (request.method !== 'GET') {
      json(response, 405, { code: 'method-not-allowed' })
      return
    }
    sync?.()
    const pending = approvals?.list().filter((record) => record.status === 'pending') ?? []
    const installer = installerState?.()
    json(response, 200, {
      operatorRole,
      capabilities: store.list(),
      approvals: pending,
      installerEnabled,
      ...(installer === undefined ? {} : { installer: { enabled: installerEnabled, ...installer } }),
      teams: teams?.() ?? [],
      connectorHealth: connectorHealth?.() ?? {},
      disabledSkills: disabledSkills?.() ?? [],
    })
  }
}
