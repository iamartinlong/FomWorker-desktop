import { describe, expect, it } from 'vitest'
import { EXPERT_TEMPLATES, applyTemplate, draftFromExpert } from './expert-templates.ts'
import type { ExpertDraft } from './validate.ts'

const EMPTY: ExpertDraft = { id: '', name: '', description: '', personaPrefix: '', planMode: false, subagent: false, skills: [], useNow: false }

describe('expert-templates', () => {
  it('模板 id / 建议 id 都不重复', () => {
    expect(new Set(EXPERT_TEMPLATES.map((t) => t.id)).size).toBe(EXPERT_TEMPLATES.length)
    expect(new Set(EXPERT_TEMPLATES.map((t) => t.suggestedId)).size).toBe(EXPERT_TEMPLATES.length)
  })

  it('套模板：填人设/说明/技能/高级能力', () => {
    const t = EXPERT_TEMPLATES.find((item) => item.id === 'weekly-report')
    expect(t).toBeDefined()
    const next = applyTemplate(t!, EMPTY)
    expect(next.id).toBe('weekly-report-assistant')
    expect(next.name).toBe('周报助手')
    expect(next.personaPrefix).toContain('周报')
    expect(next.skills).toEqual(['weekly-report'])
    expect(next.examples?.length).toBeGreaterThan(0)
    expect(next.planMode).toBe(false)
  })

  it('用户已填 id ⇒ 不被模板覆盖；useNow 保留', () => {
    const t = EXPERT_TEMPLATES.find((item) => item.id === 'data-analyst')!
    const next = applyTemplate(t, { ...EMPTY, id: 'my-analyst', useNow: true })
    expect(next.id).toBe('my-analyst')
    expect(next.planMode).toBe(true)
    expect(next.useNow).toBe(true)
  })

  it('draftFromExpert：从导出包读回编辑草稿', () => {
    const draft = draftFromExpert({
      id: 'e1',
      name: 'E1',
      description: 'D',
      persona: { prefix: 'P' },
      tools: { enable: ['plan-mode', 'tool-subagent'] },
      skills: ['s1'],
    })
    expect(draft).toEqual({
      id: 'e1',
      name: 'E1',
      description: 'D',
      personaPrefix: 'P',
      planMode: true,
      subagent: true,
      skills: ['s1'],
      examples: [],
      useNow: false,
    })
  })

  it('draftFromExpert：缺字段按空处理', () => {
    expect(draftFromExpert({ id: 'e2', name: 'E2' })).toEqual({
      id: 'e2',
      name: 'E2',
      description: '',
      personaPrefix: '',
      planMode: false,
      subagent: false,
      skills: [],
      examples: [],
      useNow: false,
    })
  })
})
