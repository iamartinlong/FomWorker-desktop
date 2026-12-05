import { describe, expect, it } from 'vitest'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { STATE_ROUTE, createStateHandler } from './state-route.ts'
import { createCapabilityStore } from './executor.ts'
import { createApprovalStore } from './approvals.ts'

function fakeRes(): { response: ServerResponse; out: { status?: number; body?: string } } {
  const out: { status?: number; body?: string } = {}
  const response = {
    writeHead: (status: number) => { out.status = status; return response },
    end: (body?: string) => { out.body = body },
  }
  return { response: response as unknown as ServerResponse, out }
}

describe('office-console · 状态读路由', () => {
  it('route 常量', () => expect(STATE_ROUTE).toBe('/office/console/state'))

  it('GET 返回操作者角色 + 能力启用态', () => {
    const store = createCapabilityStore([{ id: 'skill:a', enabled: true }, { id: 'connector:b', enabled: false }])
    const handler = createStateHandler(store, 'owner')
    const { response, out } = fakeRes()
    handler({ method: 'GET' } as IncomingMessage, response)
    expect(out.status).toBe(200)
    const body = JSON.parse(out.body ?? '{}') as { operatorRole: string; capabilities: { id: string; enabled: boolean }[]; installerEnabled: boolean }
    expect(body.operatorRole).toBe('owner')
    expect(body.capabilities).toEqual([{ id: 'skill:a', enabled: true }, { id: 'connector:b', enabled: false }])
    expect(body.installerEnabled).toBe(false)
  })

  it('teams 现读并回传（缺省空数组）', () => {
    const team = { id: 'weekly-ops', name: '周报团', description: '', roles: [{ name: '数据分析' }], strategy: 'parallel' as const }
    const handler = createStateHandler(createCapabilityStore([]), 'owner', undefined, false, undefined, undefined, () => [team])
    const { response, out } = fakeRes()
    handler({ method: 'GET' } as IncomingMessage, response)
    expect((JSON.parse(out.body ?? '{}') as { teams: unknown[] }).teams).toEqual([team])
    const empty = fakeRes()
    createStateHandler(createCapabilityStore([]), 'owner')({ method: 'GET' } as IncomingMessage, empty.response as ServerResponse)
    expect((JSON.parse(empty.out.body ?? '{}') as { teams: unknown[] }).teams).toEqual([])
  })

  it('installerEnabled 透传', () => {
    const handler = createStateHandler(createCapabilityStore([]), 'owner', undefined, true)
    const { response, out } = fakeRes()
    handler({ method: 'GET' } as IncomingMessage, response)
    expect((JSON.parse(out.body ?? '{}') as { installerEnabled: boolean }).installerEnabled).toBe(true)
  })

  it('GET 带 approvals 时只返回 pending', () => {
    const store = createCapabilityStore([{ id: 'connector:cunzhao', enabled: false }])
    const approvals = createApprovalStore()
    const pending = approvals.request('connector.install', { id: 'connector:cunzhao', ref: 'cunzhao' })
    const granted = approvals.request('connector.remove', { id: 'connector:cunzhao', ref: 'cunzhao' })
    approvals.grant(granted.id)
    const handler = createStateHandler(store, 'owner', approvals)
    const { response, out } = fakeRes()
    handler({ method: 'GET' } as IncomingMessage, response)
    const body = JSON.parse(out.body ?? '{}') as { approvals: { id: string; action: string; status: string }[] }
    expect(body.approvals).toHaveLength(1)
    expect(body.approvals[0]?.id).toBe(pending.id)
    expect(body.approvals[0]?.action).toBe('connector.install')
  })

  it('非 GET ⇒ 405', () => {
    const handler = createStateHandler(createCapabilityStore([]), 'owner')
    const { response, out } = fakeRes()
    handler({ method: 'POST' } as IncomingMessage, response)
    expect(out.status).toBe(405)
  })

  it('sync 在返回前补入新条目（新建专家立即可见）', () => {
    const store = createCapabilityStore([{ id: 'skill:a', enabled: true }])
    const handler = createStateHandler(store, 'owner', undefined, false, () => {
      store.sync([{ id: 'skill:a', enabled: true }, { id: 'expert:fresh', enabled: true }])
    })
    const { response, out } = fakeRes()
    handler({ method: 'GET' } as IncomingMessage, response)
    const body = JSON.parse(out.body ?? '{}') as { capabilities: { id: string; enabled: boolean }[] }
    expect(body.capabilities).toEqual([{ id: 'skill:a', enabled: true }, { id: 'expert:fresh', enabled: true }])
  })

  it('带 installerState 时返回装卸开关的配置值与重启提示', () => {
    const handler = createStateHandler(createCapabilityStore([]), 'owner', undefined, false, undefined,
      () => ({ configured: true, restartRequired: true }))
    const { response, out } = fakeRes()
    handler({ method: 'GET' } as IncomingMessage, response)
    const body = JSON.parse(out.body ?? '{}') as { installer?: { enabled: boolean; configured: boolean; restartRequired: boolean } }
    expect(body.installer).toEqual({ enabled: false, configured: true, restartRequired: true })
  })
})
