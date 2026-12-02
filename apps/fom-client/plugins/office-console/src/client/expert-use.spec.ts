import { describe, expect, it } from 'vitest'
import { presetHealthOf, presetStateOf, recentWorkspaceId } from './expert-use.ts'

describe('recentWorkspaceId', () => {
  it('按工作区内最新会话的 updatedAt 选', () => {
    const workspaces = [
      { workspaceId: 'w1', sessionIds: ['s1'], createdAt: '2026-01-01T00:00:00Z' },
      { workspaceId: 'w2', sessionIds: ['s2', 's3'], createdAt: '2026-01-01T00:00:00Z' },
    ]
    expect(recentWorkspaceId(workspaces, {
      s1: { updatedAt: 10 },
      s2: { updatedAt: 30 },
      s3: { updatedAt: 20 },
    })).toBe('w2')
  })

  it('工作区没有会话时回落 createdAt', () => {
    const workspaces = [
      { workspaceId: 'old', sessionIds: [], createdAt: '2026-01-01T00:00:00Z' },
      { workspaceId: 'new', sessionIds: [], createdAt: '2026-02-01T00:00:00Z' },
    ]
    expect(recentWorkspaceId(workspaces, {})).toBe('new')
  })

  it('空列表 ⇒ undefined', () => {
    expect(recentWorkspaceId([], {})).toBeUndefined()
  })
})

describe('presetHealthOf / presetStateOf', () => {
  it('健康 / 加载失败 / 未注册', () => {
    const health = presetHealthOf([
      { id: 'smoke-use' },
      { id: 'bad', broken: 'service "x" has been registered' },
    ])
    expect(health).toEqual({ 'smoke-use': null, bad: 'service "x" has been registered' })
    expect(presetStateOf(health, 'smoke-use')).toEqual({ kind: 'ok' })
    expect(presetStateOf(health, 'bad')).toEqual({ kind: 'broken', reason: 'service "x" has been registered' })
    expect(presetStateOf(health, 'psi')).toEqual({ kind: 'missing' })
  })

  it('roster 未加载 / id 缺失 ⇒ missing', () => {
    expect(presetStateOf(undefined, 'smoke-use')).toEqual({ kind: 'missing' })
    expect(presetStateOf({}, '')).toEqual({ kind: 'missing' })
  })
})
