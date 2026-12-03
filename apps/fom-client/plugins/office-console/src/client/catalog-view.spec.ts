import { describe, expect, it } from 'vitest'
import { DEFAULT_CATALOG } from '../../../office-catalog/catalog.ts'
import { actionNameOf, actionOf, type CatalogEntry, categoriesOf, filterEntries, groupByKind, skillRefOf } from './catalog-view.ts'

const entry = (id: string, kind: string, category?: string): CatalogEntry => ({ id, kind, name: id, ...(category === undefined ? {} : { category }) })

const ENTRIES: CatalogEntry[] = [
  entry('skill:a', 'skill', '办公协作'),
  entry('skill:b', 'skill', '文档'),
  entry('skill:c', 'skill', '办公协作'),
  entry('expert:x', 'expert'),
  entry('connector:y', 'connector', '接入'),
]

describe('groupByKind', () => {
  it('按 kind 分组且保序', () => {
    const g = groupByKind(ENTRIES)
    expect(Object.keys(g).sort()).toEqual(['connector', 'expert', 'skill'])
    expect(g.skill?.map((e) => e.id)).toEqual(['skill:a', 'skill:b', 'skill:c'])
    expect(g.expert).toHaveLength(1)
  })

  it('空输入', () => {
    expect(groupByKind([])).toEqual({})
  })
})

describe('categoriesOf', () => {
  it('去重、保序、剔空', () => {
    expect(categoriesOf(ENTRIES.filter((e) => e.kind === 'skill'))).toEqual(['办公协作', '文档'])
  })

  it('全空返回 []', () => {
    expect(categoriesOf([entry('skill:z', 'skill')])).toEqual([])
  })
})

describe('filterEntries', () => {
  const skills = ENTRIES.filter((e) => e.kind === 'skill')

  it('市场：全返回', () => {
    expect(filterEntries(skills, 'market', null, {})).toHaveLength(3)
  })

  it('已安装：按 enabled 过滤', () => {
    expect(filterEntries(skills, 'installed', null, { 'skill:a': true, 'skill:c': true }).map((e) => e.id)).toEqual(['skill:a', 'skill:c'])
  })

  it('分类筛选', () => {
    expect(filterEntries(skills, 'market', '办公协作', {}).map((e) => e.id)).toEqual(['skill:a', 'skill:c'])
  })

  it('已安装 + 分类叠加', () => {
    expect(filterEntries(skills, 'installed', '文档', { 'skill:b': true, 'skill:a': true }).map((e) => e.id)).toEqual(['skill:b'])
  })

  it('返回新数组（不改输入）', () => {
    const out = filterEntries(skills, 'market', null, {})
    expect(out).not.toBe(skills)
    expect(skills).toHaveLength(3)
  })

  it('关键字：名称 / 描述 / 标签 / ref，忽略大小写', () => {
    const rich: CatalogEntry[] = [
      { id: 'skill:ppt', kind: 'skill', name: '幻灯片', description: '生成 PPT', tags: ['演示', 'Deck'] },
      { id: 'skill:xlsx', kind: 'skill', name: '表格', description: '生成 Excel', tags: ['数据'] },
    ]
    expect(filterEntries(rich, 'market', null, {}, '幻灯').map((e) => e.id)).toEqual(['skill:ppt'])
    expect(filterEntries(rich, 'market', null, {}, 'excel').map((e) => e.id)).toEqual(['skill:xlsx'])
    expect(filterEntries(rich, 'market', null, {}, 'deck').map((e) => e.id)).toEqual(['skill:ppt'])
    expect(filterEntries(rich, 'market', null, {}, '  ')).toHaveLength(2)
    expect(filterEntries(rich, 'market', null, {}, '不存在')).toHaveLength(0)
  })
})

/**
 * 主按钮分流（缺口 A/C 的回归）。
 *
 * 样本取自**真实来源**：平台条目取 `DEFAULT_CATALOG`，本地技能/专家取
 * `office-catalog/index.ts` 的合成形状，MCP 条目取 `catalog.local.json` 的真实形状。
 */
describe('actionOf / actionNameOf', () => {
  // 真·飞书条目：随包常驻的 bundle，同样带 ref —— 旧逻辑按「有没有 ref」判，把它当成可装/卸。
  const FEISHU = DEFAULT_CATALOG.find((e) => e.id === 'connector:feishu')
  const PLATFORM_SKILL = DEFAULT_CATALOG.find((e) => e.id === 'skill:office-docx')
  const PLATFORM_EXPERT = DEFAULT_CATALOG.find((e) => e.id === 'expert:standard')

  // 本地受管技能（`managedSkillEntries` 合成）。
  const LOCAL_SKILL: CatalogEntry = {
    id: 'skill:health-report-analysis',
    kind: 'skill',
    name: '体检报告分析',
    version: '0.1.0',
    category: '自建',
    origin: 'local',
    defaultEnabled: true,
    source: { kind: 'skill-provider', ref: 'office-skills:health-report-analysis' },
  }

  // 本地专家 delta（`expertEntries` 合成）。
  const LOCAL_EXPERT: CatalogEntry = {
    id: 'expert:my-assistant',
    kind: 'expert',
    name: '我的助理',
    version: '0.1.0',
    category: '自建',
    origin: 'local',
    defaultEnabled: true,
    source: { kind: 'agent-preset', ref: 'my-assistant' },
  }

  // 用户自建的 MCP 连接器（`catalog.local.json` 的真实形状）。
  const MCP_CONNECTOR: CatalogEntry = {
    id: 'connector:cunzhao',
    kind: 'connector',
    name: '村召文档 MCP',
    version: '0.1.0',
    category: '自建',
    origin: 'local',
    defaultEnabled: true,
    source: { kind: 'mcp', ref: 'cunzhao' },
    spec: { transport: 'streamable-http', serverName: 'cunzhao' },
  }

  it('飞书是随包 bundle：绝不走 connector.install（旧行为 = 按钮是死的）', () => {
    expect(FEISHU).toBeDefined()
    const action = actionOf(FEISHU as CatalogEntry)
    expect(action).toEqual({ kind: 'toggle' })
    expect(action.kind).not.toBe('install-connector')
    expect(actionNameOf(FEISHU as CatalogEntry, false)).toBe('capability.toggle')
    expect(actionNameOf(FEISHU as CatalogEntry, true)).toBe('capability.toggle')
  })

  it('MCP 连接器：走真装卸，方向随安装态', () => {
    expect(actionOf(MCP_CONNECTOR)).toEqual({ kind: 'install-connector', ref: 'cunzhao' })
    expect(actionNameOf(MCP_CONNECTOR, false)).toBe('connector.install')
    expect(actionNameOf(MCP_CONNECTOR, true)).toBe('connector.remove')
  })

  it('本地技能：删除走 skill.remove（不是 capability.toggle）', () => {
    expect(actionOf(LOCAL_SKILL)).toEqual({ kind: 'remove-skill', slug: 'health-report-analysis' })
    expect(actionNameOf(LOCAL_SKILL, true)).toBe('skill.remove')
  })

  it('本地专家：删除走 expert.remove（UI 此前无入口）', () => {
    expect(actionOf(LOCAL_EXPERT)).toEqual({ kind: 'remove-expert', id: 'my-assistant' })
    expect(actionNameOf(LOCAL_EXPERT, true)).toBe('expert.remove')
  })

  it('平台技能 / 平台专家：仍是开关', () => {
    expect(actionOf(PLATFORM_SKILL as CatalogEntry)).toEqual({ kind: 'toggle' })
    expect(actionOf(PLATFORM_EXPERT as CatalogEntry)).toEqual({ kind: 'toggle' })
    expect(actionNameOf(PLATFORM_SKILL as CatalogEntry, false)).toBe('capability.toggle')
  })

  it('mcp 但 ref 为空：回落为开关（没有可装的东西）', () => {
    const broken: CatalogEntry = { ...MCP_CONNECTOR, source: { kind: 'mcp', ref: '' } }
    expect(actionOf(broken)).toEqual({ kind: 'toggle' })
  })

  it('bundle 型连接器即使 ref 非空也不装卸（对所有平台连接器成立）', () => {
    const connectors = DEFAULT_CATALOG.filter((e) => e.kind === 'connector')
    expect(connectors.length).toBeGreaterThan(0)
    for (const entry of connectors) {
      if (entry.source.kind === 'mcp') continue
      expect(actionOf(entry)).toEqual({ kind: 'toggle' })
    }
  })

  it('skillRefOf：目录 id → 专家技能过滤值', () => {
    expect(skillRefOf('skill:meeting-minutes')).toBe('meeting-minutes')
    expect(skillRefOf('meeting-minutes')).toBe('meeting-minutes')
  })
})
