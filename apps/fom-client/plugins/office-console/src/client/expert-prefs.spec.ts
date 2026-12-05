import { describe, expect, it } from 'vitest'
import {
  EXPERT_PREFS_KEY,
  MAX_RECENT,
  markRecent,
  orderExperts,
  readExpertPrefs,
  togglePin,
  writeExpertPrefs,
  type ExpertPrefs,
  type StorageLike,
} from './expert-prefs.ts'

function fakeStorage(initial: Record<string, string> = {}): StorageLike & { data: Record<string, string> } {
  const data = { ...initial }
  return {
    data,
    getItem: (key) => data[key] ?? null,
    setItem: (key, value) => { data[key] = value },
  }
}

describe('expert-prefs', () => {
  it('读写往返；坏 JSON ⇒ 空', () => {
    const storage = fakeStorage()
    writeExpertPrefs(storage, { pinned: ['expert:a'], recent: ['expert:b'] })
    expect(readExpertPrefs(storage)).toEqual({ pinned: ['expert:a'], recent: ['expert:b'] })
    storage.setItem(EXPERT_PREFS_KEY, '{bad')
    expect(readExpertPrefs(storage)).toEqual({ pinned: [], recent: [] })
  })

  it('置顶切换', () => {
    expect(togglePin({ pinned: [], recent: [] }, 'expert:a').pinned).toEqual(['expert:a'])
    expect(togglePin({ pinned: ['expert:a'], recent: [] }, 'expert:a').pinned).toEqual([])
  })

  it('最近使用去重、置前、截断', () => {
    let prefs: ExpertPrefs = { pinned: [], recent: [] }
    for (let i = 0; i < MAX_RECENT + 2; i += 1) prefs = { ...prefs, ...markRecent(prefs, `expert:${i}`) }
    expect(prefs.recent).toHaveLength(MAX_RECENT)
    expect(prefs.recent[0]).toBe(`expert:${MAX_RECENT + 1}`)
    const again = markRecent(prefs, 'expert:2')
    expect(again.recent[0]).toBe('expert:2')
    expect(new Set(again.recent).size).toBe(again.recent.length)
  })

  it('排序：置顶 → 最近 → 原顺序，去重', () => {
    const entries = [{ id: 'expert:a' }, { id: 'expert:b' }, { id: 'expert:c' }]
    expect(orderExperts(entries, { pinned: ['expert:c'], recent: ['expert:b', 'expert:c'] }).map((e) => e.id))
      .toEqual(['expert:c', 'expert:b', 'expert:a'])
    expect(orderExperts(entries, { pinned: ['expert:x'], recent: [] }).map((e) => e.id))
      .toEqual(['expert:a', 'expert:b', 'expert:c'])
  })
})
