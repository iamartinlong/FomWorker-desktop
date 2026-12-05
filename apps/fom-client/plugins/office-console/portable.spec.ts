import { describe, expect, it } from 'vitest'
import {
  EXPERT_KIND,
  PORTABLE_VERSION,
  SKILL_KIND,
  TEAM_KIND,
  exportExpert,
  exportSkill,
  exportTeam,
  parsePortableExpert,
  parsePortableSkill,
  parsePortableTeam,
  portableKind,
} from './portable.ts'

describe('office-console · portable（C4e 可分享包）', () => {
  it('exportSkill → 包；parse 往返一致', () => {
    const pkg = exportSkill({ slug: 's', name: 'N', description: 'D', body: 'B' })
    expect(pkg).toEqual({ kind: SKILL_KIND, version: PORTABLE_VERSION, slug: 's', name: 'N', description: 'D', body: 'B' })
    expect(parsePortableSkill(pkg).skill).toEqual(pkg)
  })

  it('parsePortableSkill 响亮拒（kind / version / slug / name / body 逐项报）', () => {
    expect(parsePortableSkill({ kind: 'x' }).problems).toContain(`kind 须为 ${SKILL_KIND}（收到 "x"）`)
    expect(parsePortableSkill({ kind: SKILL_KIND, version: 99 }).problems.some((p) => p.includes('version 须为'))).toBe(true)
    const bad = parsePortableSkill({ kind: SKILL_KIND, version: PORTABLE_VERSION, slug: 'BAD', name: '', body: '' }).problems
    expect(bad.some((p) => p.includes('slug 非法'))).toBe(true)
    expect(bad).toContain('缺 name')
    expect(bad).toContain('缺 body')
  })

  it('parsePortableSkill 非对象 → 拒', () => {
    expect(parsePortableSkill('nope').problems).toEqual(['不是对象'])
  })

  it('exportExpert / parsePortableExpert 往返一致', () => {
    const pkg = exportExpert({ id: 'e1', name: 'E', description: 'D', persona: { prefix: 'p' }, tools: { enable: ['x'] }, skills: ['s'] })
    expect(pkg).toEqual({ kind: EXPERT_KIND, version: PORTABLE_VERSION, id: 'e1', name: 'E', description: 'D', persona: { prefix: 'p' }, tools: { enable: ['x'] }, skills: ['s'] })
    expect(parsePortableExpert(pkg).expert).toEqual(pkg)
  })

  it('示例提示词随包往返（导入导出不丢）', () => {
    const pkg = exportExpert({
      id: 'e2', name: 'E2', description: '', persona: {}, tools: {},
      examples: ['把这段会议记录整理成纪要', '列出待办和负责人'],
    })
    expect(pkg.examples).toEqual(['把这段会议记录整理成纪要', '列出待办和负责人'])
    expect(parsePortableExpert(pkg).expert?.examples).toEqual(['把这段会议记录整理成纪要', '列出待办和负责人'])
  })

  it('parsePortableExpert 响亮拒（kind / id）', () => {
    expect(parsePortableExpert({ kind: 'x' }).problems.some((p) => p.includes('kind 须为'))).toBe(true)
    expect(parsePortableExpert({ kind: EXPERT_KIND, version: PORTABLE_VERSION, id: 'BAD' }).problems.some((p) => p.includes('id 非法'))).toBe(true)
  })

  it('portableKind 按 kind 判别', () => {
    expect(portableKind({ kind: SKILL_KIND })).toBe('skill')
    expect(portableKind({ kind: EXPERT_KIND })).toBe('expert')
    expect(portableKind({ kind: TEAM_KIND })).toBe('team')
    expect(portableKind({ kind: 'x' })).toBeUndefined()
    expect(portableKind(null)).toBeUndefined()
  })

  it('exportTeam / parsePortableTeam 往返一致（角色与策略不丢）', () => {
    const team = {
      id: 'weekly-ops',
      name: '周报运营团',
      description: '三角协作',
      lead: 'weekly-report-assistant',
      roles: [{ name: '数据分析', persona: '找趋势' }, { name: '撰写', model: 'openai/gpt-5' }],
      strategy: 'sequential' as const,
    }
    const pkg = exportTeam(team)
    expect(pkg).toEqual({ kind: TEAM_KIND, version: PORTABLE_VERSION, team })
    expect(parsePortableTeam(pkg).team).toEqual(team)
  })

  it('parsePortableTeam 响亮拒（包头 / 团队字段）', () => {
    expect(parsePortableTeam({ kind: 'x' }).problems.some((p) => p.includes('kind 须为'))).toBe(true)
    expect(parsePortableTeam({ kind: TEAM_KIND, version: PORTABLE_VERSION, team: { id: 'BAD', name: 'N', roles: [{ name: 'r' }] } })
      .problems.some((p) => p.includes('id 非法'))).toBe(true)
    expect(parsePortableTeam({ kind: TEAM_KIND, version: PORTABLE_VERSION, team: { id: 't', name: 'N', roles: [] } })
      .problems).toContain('至少需要一个角色')
    expect(parsePortableTeam(null).problems).toEqual(['不是对象'])
  })
})
