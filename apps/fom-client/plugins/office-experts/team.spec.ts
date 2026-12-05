import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { ExpertDelta } from './delta.ts'
import {
  composeTeamDelta,
  listTeamIds,
  listTeamSpecs,
  parseTeamSpec,
  readTeamSpec,
  removeTeamSpec,
  teamBrief,
  teamIdProblem,
  writeTeamSpec,
  type TeamSpec,
} from './team.ts'

const sample: TeamSpec = {
  id: 'weekly-ops',
  name: '周报运营团',
  description: '数据、风险、写作三角协作',
  lead: 'weekly-report-assistant',
  roles: [
    { name: '数据分析', persona: '从数据里找趋势与异常' },
    { name: '风险审阅', persona: '挑出口径问题' },
    { name: '撰写', persona: '把结论写成周报', model: 'openai/gpt-5' },
  ],
  strategy: 'parallel',
}

describe('office-experts · 专家团定义', () => {
  let dir: string
  beforeEach(() => { dir = mkdtempSync(join(tmpdir(), 'fom-team-')) })
  afterEach(() => { rmSync(dir, { recursive: true, force: true }) })

  it('解析合法团队（缺省 parallel，保留角色与模型）', () => {
    const { team, problems } = parseTeamSpec(sample)
    expect(problems).toEqual([])
    expect(team).toEqual(sample)
    expect(parseTeamSpec({ ...sample, strategy: 'sequential' }).team?.strategy).toBe('sequential')
    expect(parseTeamSpec({ ...sample, strategy: 'weird' }).team?.strategy).toBe('parallel')
  })

  it('拒非法：坏 id / 缺名 / 无角色 / 角色超 8 个', () => {
    expect(parseTeamSpec({ ...sample, id: 'Bad' }).problems).toContainEqual(expect.stringContaining('id 非法'))
    expect(parseTeamSpec({ ...sample, name: '' }).problems).toContain('缺 name')
    expect(parseTeamSpec({ ...sample, roles: [] }).problems).toContain('至少需要一个角色')
    const many = Array.from({ length: 9 }, (_, i) => ({ name: `r${i}` }))
    expect(parseTeamSpec({ ...sample, roles: many }).problems).toContain('角色最多 8 个')
  })

  it('丢弃无名角色（宽松解析）', () => {
    const { team } = parseTeamSpec({ ...sample, roles: [{ name: '  ' }, { name: '有效', persona: 'p' }] })
    expect(team?.roles).toEqual([{ name: '有效', persona: 'p' }])
  })

  it('团队说明含全部角色、问法与策略，且不含模板变量', () => {
    const brief = teamBrief(sample)
    for (const role of sample.roles) expect(brief).toContain(role.name)
    expect(brief).toContain('并行')
    expect(brief).not.toContain('{{')
    expect(teamBrief({ ...sample, strategy: 'sequential' })).toContain('按顺序派发')
    // 换模型后实测：团长会在回复里「扮演角色」而不真派发 ⇒ 必须显式禁止模拟。
    expect(brief).toContain('必须用 subagent 工具真实派发')
    expect(brief).toContain('不要自己在回复里扮演角色')
  })

  it('团长 delta：强开 tool-subagent、拼团队说明、继承团长人设/技能', () => {
    const lead: ExpertDelta = {
      id: 'weekly-report-assistant',
      name: '周报助手',
      description: '',
      persona: { prefix: '你是周报专家', suffix: '回答简洁。' },
      tools: { enable: ['tool-web'], disable: ['tool-subagent', 'plan-mode'] },
      skills: ['meeting-minutes'],
      examples: ['把这周工作整理成周报'],
    }
    const delta = composeTeamDelta(sample, lead)
    expect(delta.id).toBe('weekly-ops')
    expect(delta.name).toBe('周报运营团')
    expect(delta.persona.prefix).toBe('你是周报专家')
    expect(delta.persona.suffix).toContain('回答简洁。')
    expect(delta.persona.suffix).toContain('周报运营团')
    expect(delta.tools.enable).toContain('tool-subagent')
    expect(delta.tools.enable).toContain('tool-web')
    expect(delta.tools.disable).toEqual(['plan-mode'])
    expect(delta.skills).toEqual(['meeting-minutes'])
    expect(delta.examples).toEqual(['把这周工作整理成周报'])
  })

  it('无团长专家也能合成（纯基座 + 团队说明）', () => {
    const delta = composeTeamDelta(sample)
    expect(delta.persona.prefix).toBeUndefined()
    expect(delta.persona.suffix).toContain('周报运营团')
    expect(delta.tools.enable).toEqual(['tool-subagent'])
  })

  it('id 冲突说明：专家优先提示，其次「已存在」', () => {
    expect(teamIdProblem('x', { teamExists: false, expertExists: false })).toBeUndefined()
    expect(teamIdProblem('x', { teamExists: true, expertExists: false })).toContain('已存在')
    expect(teamIdProblem('x', { teamExists: true, expertExists: true })).toContain('已被专家使用')
  })

  it('读写往返 / 列出 / 删除', () => {
    writeTeamSpec(dir, sample)
    writeTeamSpec(dir, { ...sample, id: 'second', name: '第二团' })
    expect(listTeamIds(dir)).toEqual(['second', 'weekly-ops'])
    expect(readTeamSpec(dir, 'weekly-ops')).toEqual(sample)
    expect(listTeamSpecs(dir)).toHaveLength(2)
    expect(removeTeamSpec(dir, 'weekly-ops')).toBe(true)
    expect(removeTeamSpec(dir, 'weekly-ops')).toBe(false)
    expect(listTeamIds(dir)).toEqual(['second'])
  })

  it('坏文件跳过（不炸列表）', () => {
    writeTeamSpec(dir, sample)
    writeTeamSpec(dir, { ...sample, id: 'broken', roles: [] } as TeamSpec)
    expect(listTeamSpecs(dir).map((team) => team.id)).toEqual(['weekly-ops'])
  })
})
