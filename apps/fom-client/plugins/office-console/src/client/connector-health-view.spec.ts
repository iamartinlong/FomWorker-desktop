import { describe, expect, it } from 'vitest'
import { formatAgo } from './connector-health-view.ts'

const NOW = Date.parse('2026-12-05T12:00:00.000Z')

describe('office-console · 连接器健康相对时间', () => {
  it('按距离分档：刚刚 / 分钟 / 小时 / 天 / 日期', () => {
    expect(formatAgo('2026-12-05T11:59:30.000Z', NOW)).toBe('刚刚')
    expect(formatAgo('2026-12-05T11:55:00.000Z', NOW)).toBe('5 分钟前')
    expect(formatAgo('2026-12-05T10:00:00.000Z', NOW)).toBe('2 小时前')
    expect(formatAgo('2026-12-03T12:00:00.000Z', NOW)).toBe('2 天前')
    expect(formatAgo('2026-11-01T00:00:00.000Z', NOW)).toBe('2026-11-01')
  })

  it('非法 / 空时间 ⇒ 空串；未来时间按刚刚', () => {
    expect(formatAgo('')).toBe('')
    expect(formatAgo('not-a-date', NOW)).toBe('')
    expect(formatAgo('2026-12-06T00:00:00.000Z', NOW)).toBe('刚刚')
  })
})
