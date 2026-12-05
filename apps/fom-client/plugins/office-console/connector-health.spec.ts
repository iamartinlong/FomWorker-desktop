import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { CONNECTOR_HEALTH_FILE, readConnectorHealth, recordConnectorHealth } from './connector-health.ts'

describe('office-console · 连接器健康快照', () => {
  let dir: string
  beforeEach(() => { dir = mkdtempSync(join(tmpdir(), 'fom-health-')) })
  afterEach(() => { rmSync(dir, { recursive: true, force: true }) })

  it('写入后读回；坏文件 / 缺文件 ⇒ 空对象', () => {
    expect(readConnectorHealth(dir)).toEqual({})
    const at = '2026-12-05T12:00:00.000Z'
    recordConnectorHealth(dir, 'cunzhao', { ok: true, tools: ['a', 'b'], ms: 120, at })
    recordConnectorHealth(dir, 'bad', { ok: false, error: 'fetch failed', ms: 8, at })
    expect(readConnectorHealth(dir)).toEqual({
      cunzhao: { ok: true, tools: ['a', 'b'], ms: 120, at },
      bad: { ok: false, error: 'fetch failed', ms: 8, at },
    })
    writeFileSync(join(dir, CONNECTOR_HEALTH_FILE), '{not json')
    expect(readConnectorHealth(dir)).toEqual({})
  })

  it('最多保留 100 条，按时间淘汰最旧', () => {
    for (let i = 0; i < 105; i += 1) {
      recordConnectorHealth(dir, `c${i}`, { ok: true, ms: i, at: new Date(Date.parse('2026-12-05T00:00:00.000Z') + i * 1000).toISOString() })
    }
    const health = readConnectorHealth(dir)
    expect(Object.keys(health)).toHaveLength(100)
    expect(health.c0).toBeUndefined()
    expect(health.c4).toBeUndefined()
    expect(health.c5).toBeDefined()
    expect(health.c104).toBeDefined()
  })
})
