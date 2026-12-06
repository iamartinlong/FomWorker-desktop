import { describe, expect, it, vi } from 'vitest'
import { createCapabilityStore, createConsoleExecutor, type InstallerPort } from './executor.ts'
import { createApprovalStore } from './approvals.ts'

const seed = [{ id: 'skill:a', enabled: true }, { id: 'connector:b', enabled: false }]

describe('office-console · 能力存储', () => {
  it('list/get/setEnabled', () => {
    const store = createCapabilityStore(seed)
    expect(store.list().map((s) => s.id).sort()).toEqual(['connector:b', 'skill:a'])
    expect(store.get('skill:a')?.enabled).toBe(true)
    expect(store.setEnabled('skill:a', false)?.enabled).toBe(false)
    expect(store.get('skill:a')?.enabled).toBe(false)
    expect(store.setEnabled('nope', true)).toBeUndefined()
  })

  it('sync 只补新条目、不重置已有启用位', () => {
    const store = createCapabilityStore(seed)
    store.setEnabled('skill:a', false)
    store.sync([...seed, { id: 'expert:new-one', enabled: true }])
    expect(store.get('skill:a')?.enabled).toBe(false)
    expect(store.get('expert:new-one')?.enabled).toBe(true)
    expect(store.list()).toHaveLength(3)
  })
})

describe('office-console · 真实执行体', () => {
  it('capability.toggle 翻转真实状态', async () => {
    const store = createCapabilityStore(seed)
    const execute = createConsoleExecutor({ store })
    const out = await execute('capability.toggle', { id: 'connector:b', on: true })
    expect(out).toEqual({ capability: { id: 'connector:b', enabled: true } })
    expect(store.get('connector:b')?.enabled).toBe(true)
  })

  it('capability.toggle 未知能力抛', async () => {
    const execute = createConsoleExecutor({ store: createCapabilityStore(seed) })
    await expect(execute('capability.toggle', { id: 'nope', on: true })).rejects.toThrow(/未知能力/)
  })

  it('capability.toggle 参数缺失抛', async () => {
    const execute = createConsoleExecutor({ store: createCapabilityStore(seed) })
    await expect(execute('capability.toggle', { id: 'skill:a' })).rejects.toThrow(/需要 \{ id, on \}/)
  })

  it('bundle.install 未注入 installer ⇒ dry-run（不真装）', async () => {
    const execute = createConsoleExecutor({ store: createCapabilityStore(seed) })
    const out = await execute('bundle.install', { spec: '@x/y' })
    expect(out).toEqual({ dryRun: true, action: 'bundle.install', spec: '@x/y' })
  })

  it('bundle.install/remove 注入 installer ⇒ 委托', async () => {
    const installer: InstallerPort = { install: vi.fn(async (s) => ({ installed: s })), remove: vi.fn(async (s) => ({ removed: s })) }
    const execute = createConsoleExecutor({ store: createCapabilityStore(seed), installer })
    expect(await execute('bundle.install', { spec: '@x/y' })).toEqual({ result: { installed: '@x/y' } })
    expect(await execute('bundle.remove', { spec: '@x/y' })).toEqual({ result: { removed: '@x/y' } })
    expect(installer.install).toHaveBeenCalledTimes(1)
  })

  it('bundle.install 缺 spec 抛', async () => {
    const execute = createConsoleExecutor({ store: createCapabilityStore(seed) })
    await expect(execute('bundle.install', {})).rejects.toThrow(/需要 \{ spec \}/)
  })

  it('config.edit 接受（占位；skill.create 已改为真写，见下）', async () => {
    const execute = createConsoleExecutor({ store: createCapabilityStore(seed) })
    expect((await execute('config.edit', { k: 1 }) as { accepted: boolean }).accepted).toBe(true)
  })
})

describe('office-console · 审批裁决 (approval.decide)', () => {
  it('未注入审批存储 ⇒ 抛', async () => {
    const execute = createConsoleExecutor({ store: createCapabilityStore(seed) })
    await expect(execute('approval.decide', { id: 'a1', decision: 'grant' })).rejects.toThrow(/未注入审批存储/)
  })

  it('grant 经存储', async () => {
    const approvals = createApprovalStore(() => 'a1')
    approvals.request('bundle.install', { spec: '@x/y' })
    const execute = createConsoleExecutor({ store: createCapabilityStore(seed), approvals })
    const out = await execute('approval.decide', { id: 'a1', decision: 'grant' }) as { approval: { id: string; status: string } }
    expect(out.approval.id).toBe('a1')
    expect(out.approval.status).toBe('granted')
  })

  it('缺 decision 抛；未知/非 pending id 抛', async () => {
    const execute = createConsoleExecutor({ store: createCapabilityStore(seed), approvals: createApprovalStore(() => 'a1') })
    await expect(execute('approval.decide', { id: 'a1' })).rejects.toThrow(/grant\|reject/)
    await expect(execute('approval.decide', { id: 'a1', decision: 'grant' })).rejects.toThrow(/不可裁决/)
  })
})

describe('office-console · 连接器装/卸 (connector.*)', () => {
  // 只对 **MCP 型**（独立 bundle，如村召 `cunzhao`）用这条动作。
  // 随包常驻的插件型连接器（飞书 `office-feishu`）不装 bundle，UI 应走 `capability.toggle`，
  // 由 `catalog-view.actionOf` 按 `source.kind` 分流（见 `src/client/catalog-view.spec.ts`）。
  it('未注入 installer ⇒ dry-run（不真装）', async () => {
    const execute = createConsoleExecutor({ store: createCapabilityStore(seed) })
    expect(await execute('connector.install', { id: 'connector:b', ref: 'cunzhao' }))
      .toEqual({ dryRun: true, action: 'connector.install', id: 'connector:b', ref: 'cunzhao' })
  })

  it('注入 installer ⇒ 委托 + 翻转启用位（装→on，卸→off）', async () => {
    const installer: InstallerPort = { install: vi.fn(async (s) => ({ installed: s })), remove: vi.fn(async (s) => ({ removed: s })) }
    const store = createCapabilityStore(seed)
    const execute = createConsoleExecutor({
      store,
      installer,
      // 本地 MCP：装传目录、卸传包名。
      connectorSpec: () => ({ install: 'F:/dsh/office/connectors/cunzhao', remove: '@local/cunzhao' }),
    })
    const installed = await execute('connector.install', { id: 'connector:b', ref: 'cunzhao' }) as { connector: { enabled: boolean }; result: unknown }
    expect(installed.result).toEqual({ installed: 'F:/dsh/office/connectors/cunzhao' })
    expect(installed.connector.enabled).toBe(true)
    expect(store.get('connector:b')?.enabled).toBe(true)
    expect(installer.install).toHaveBeenCalledWith('F:/dsh/office/connectors/cunzhao')
    await execute('connector.remove', { id: 'connector:b', ref: 'cunzhao' })
    expect(store.get('connector:b')?.enabled).toBe(false)
    expect(installer.remove).toHaveBeenCalledWith('@local/cunzhao')
  })

  it('未注入 connectorSpec ⇒ ref 原样透传（平台/兼容）', async () => {
    const installer: InstallerPort = { install: vi.fn(async (s) => ({ installed: s })), remove: vi.fn(async (s) => ({ removed: s })) }
    const execute = createConsoleExecutor({ store: createCapabilityStore(seed), installer })
    await execute('connector.install', { id: 'connector:b', ref: 'cunzhao' })
    expect(installer.install).toHaveBeenCalledWith('cunzhao')
  })

  it('缺 id / ref 抛', async () => {
    const execute = createConsoleExecutor({ store: createCapabilityStore(seed), installer: { install: vi.fn(), remove: vi.fn() } })
    await expect(execute('connector.install', { ref: 'x' })).rejects.toThrow(/需要 \{ id \}/)
    await expect(execute('connector.install', { id: 'connector:b' })).rejects.toThrow(/需要 \{ ref \}/)
  })
})

describe('office-console · 技能创建/删除 (skill.*)', () => {
  it('未注入 skills ⇒ dry-run（不真写）', async () => {
    const execute = createConsoleExecutor({ store: createCapabilityStore(seed) })
    expect(await execute('skill.create', { slug: 's', name: 'n', body: 'b' }))
      .toEqual({ dryRun: true, action: 'skill.create', slug: 's' })
  })

  it('注入 skills ⇒ 写/删', async () => {
    const skills = { create: vi.fn(() => 'C:/x/SKILL.md'), update: vi.fn(() => 'C:/x/SKILL.md'), remove: vi.fn(() => true), read: vi.fn(() => ({ slug: 's', name: 'n', description: 'd', body: 'b' })) }
    const execute = createConsoleExecutor({ store: createCapabilityStore(seed), skills })
    expect(await execute('skill.create', { slug: 's', name: 'n', description: 'd', body: 'b' }))
      .toEqual({ skill: { slug: 's', path: 'C:/x/SKILL.md' } })
    expect(skills.create).toHaveBeenCalledWith({ slug: 's', name: 'n', description: 'd', body: 'b' })
    expect(await execute('skill.remove', { slug: 's' })).toEqual({ skill: { slug: 's', removed: true } })
    expect(skills.remove).toHaveBeenCalledWith('s')
  })

  it('缺 slug / name / body 抛', async () => {
    const execute = createConsoleExecutor({ store: createCapabilityStore(seed), skills: { create: vi.fn(() => ''), update: vi.fn(() => ''), remove: vi.fn(() => true), read: vi.fn(() => undefined) } })
    await expect(execute('skill.create', { name: 'n', body: 'b' })).rejects.toThrow(/需要 \{ slug \}/)
    await expect(execute('skill.create', { slug: 's', body: 'b' })).rejects.toThrow(/需要 \{ name \}/)
    await expect(execute('skill.create', { slug: 's', name: 'n' })).rejects.toThrow(/需要 \{ body \}/)
  })

  it('⭐非法 slug / id ⇒ **输入类**错误（code=invalid-input，写路由映射 400）', async () => {
    const skills = { create: vi.fn(() => ''), update: vi.fn(() => ''), remove: vi.fn(() => true), read: vi.fn(() => undefined) }
    const execute = createConsoleExecutor({ store: createCapabilityStore(seed), skills })
    await expect(execute('skill.create', { slug: 'BAD', name: 'N', body: 'B' })).rejects.toMatchObject({ code: 'invalid-input' })

    const experts = { create: vi.fn(async () => ''), update: vi.fn(async () => ''), remove: vi.fn(() => true), read: vi.fn(() => undefined) }
    const execute2 = createConsoleExecutor({ store: createCapabilityStore(seed), experts })
    await expect(execute2('expert.create', { id: 'BAD', name: 'N' })).rejects.toMatchObject({ code: 'invalid-input' })
  })
})

describe('office-console · 技能编辑 (skill.update)', () => {
  it('未注入 skills ⇒ dry-run', async () => {
    const execute = createConsoleExecutor({ store: createCapabilityStore(seed) })
    expect(await execute('skill.update', { slug: 's', name: 'N', body: 'B' }))
      .toEqual({ dryRun: true, action: 'skill.update', slug: 's' })
  })

  it('已存在 ⇒ 走 update（不是 create）', async () => {
    const skills = { create: vi.fn(() => ''), update: vi.fn(() => 'C:/x/SKILL.md'), remove: vi.fn(() => true), read: vi.fn(() => ({ slug: 's', name: 'N', description: 'D', body: 'B' })) }
    const execute = createConsoleExecutor({ store: createCapabilityStore(seed), skills })
    expect(await execute('skill.update', { slug: 's', name: 'N2', description: 'D2', body: 'B2' }))
      .toEqual({ skill: { slug: 's', path: 'C:/x/SKILL.md' } })
    expect(skills.update).toHaveBeenCalledWith({ slug: 's', name: 'N2', description: 'D2', body: 'B2' })
    expect(skills.create).not.toHaveBeenCalled()
  })

  it('不存在 ⇒ 输入类错误（400），不静默新建', async () => {
    const skills = { create: vi.fn(() => ''), update: vi.fn(() => ''), remove: vi.fn(() => true), read: vi.fn(() => undefined) }
    const execute = createConsoleExecutor({ store: createCapabilityStore(seed), skills })
    await expect(execute('skill.update', { slug: 'ghost', name: 'N', body: 'B' })).rejects.toMatchObject({ code: 'invalid-input' })
    expect(skills.update).not.toHaveBeenCalled()
  })

  it('skill.setEnabled：未注入 ⇒ dry-run；注入 ⇒ 调端口', async () => {
    const bare = createConsoleExecutor({ store: createCapabilityStore(seed) })
    expect(await bare('skill.setEnabled', { name: 'weekly-report', enabled: false }))
      .toEqual({ dryRun: true, action: 'skill.setEnabled', name: 'weekly-report', enabled: false })
    const skills = {
      create: vi.fn(() => ''), update: vi.fn(() => ''), remove: vi.fn(() => true), read: vi.fn(() => undefined),
      setEnabled: vi.fn(),
    }
    const execute = createConsoleExecutor({ store: createCapabilityStore(seed), skills })
    expect(await execute('skill.setEnabled', { name: 'x', enabled: false }))
      .toEqual({ skill: { name: 'x', enabled: false } })
    expect(skills.setEnabled).toHaveBeenCalledWith('x', false)
  })

  it('skill.usage 回引用该技能的专家（缺省端口 ⇒ 无引用）', async () => {
    const experts = {
      create: vi.fn(async () => ''), update: vi.fn(async () => ''), remove: vi.fn(() => true),
      read: vi.fn(() => undefined),
      usage: vi.fn(() => [{ id: 'weekly-report-assistant', name: '周报助手' }]),
    }
    const execute = createConsoleExecutor({ store: createCapabilityStore(seed), experts })
    expect(await execute('skill.usage', { slug: 'weekly-report' }))
      .toEqual({ skill: { slug: 'weekly-report', experts: [{ id: 'weekly-report-assistant', name: '周报助手' }] } })
    expect(experts.usage).toHaveBeenCalledWith('weekly-report')

    const bare = { create: vi.fn(async () => ''), update: vi.fn(async () => ''), remove: vi.fn(() => true), read: vi.fn(() => undefined) }
    expect(await createConsoleExecutor({ store: createCapabilityStore(seed), experts: bare })('skill.usage', { slug: 'x' }))
      .toEqual({ skill: { slug: 'x', experts: [] } })
  })
})

describe('office-console · 专家创建/删除 (expert.*)', () => {
  it('未注入 experts ⇒ dry-run（不真写）', async () => {
    const execute = createConsoleExecutor({ store: createCapabilityStore(seed) })
    expect(await execute('expert.create', { id: 'e1', name: 'E1' }))
      .toEqual({ dryRun: true, action: 'expert.create', id: 'e1' })
  })

  it('注入 experts ⇒ 写/删', async () => {
    const experts = { create: vi.fn(async () => 'C:/x/presets/e1.json'), update: vi.fn(async () => 'C:/x/presets/e1.json'), remove: vi.fn(() => true), read: vi.fn(() => ({ id: 'e1', name: 'E1', description: 'd', persona: {}, tools: {} })) }
    const execute = createConsoleExecutor({ store: createCapabilityStore(seed), experts })
    expect(await execute('expert.create', { id: 'e1', name: 'E1', description: 'd', persona: { prefix: 'p' }, tools: { enable: ['plan-mode'] }, skills: ['s'] }))
      .toEqual({ expert: { id: 'e1', path: 'C:/x/presets/e1.json' } })
    expect(experts.create).toHaveBeenCalledWith({ id: 'e1', name: 'E1', description: 'd', persona: { prefix: 'p' }, tools: { enable: ['plan-mode'] }, skills: ['s'] })
    expect(await execute('expert.remove', { id: 'e1' })).toEqual({ expert: { id: 'e1', removed: true } })
    expect(experts.remove).toHaveBeenCalledWith('e1')
  })

  it('缺 id / name 抛', async () => {
    const execute = createConsoleExecutor({ store: createCapabilityStore(seed), experts: { create: vi.fn(async () => ''), update: vi.fn(async () => ''), remove: vi.fn(() => true), read: vi.fn(() => undefined) } })
    await expect(execute('expert.create', { name: 'E1' })).rejects.toThrow(/需要 \{ id \}/)
    await expect(execute('expert.create', { id: 'e1' })).rejects.toThrow(/需要 \{ name \}/)
  })
})

describe('office-console · 专家编辑 (expert.update)', () => {
  it('未注入 experts ⇒ dry-run', async () => {
    const execute = createConsoleExecutor({ store: createCapabilityStore(seed) })
    expect(await execute('expert.update', { id: 'e1', name: 'E1' }))
      .toEqual({ dryRun: true, action: 'expert.update', id: 'e1' })
  })

  it('已存在 ⇒ 走 update（而不是 create）', async () => {
    const experts = {
      create: vi.fn(async () => 'C:/x/presets/e1.json'),
      update: vi.fn(async () => 'C:/x/presets/e1.json'),
      remove: vi.fn(() => true),
      read: vi.fn(() => ({ id: 'e1', name: 'E1', description: 'd', persona: {}, tools: {} })),
    }
    const execute = createConsoleExecutor({ store: createCapabilityStore(seed), experts })
    expect(await execute('expert.update', { id: 'e1', name: 'E1 改名', persona: { prefix: 'p2' }, skills: ['meeting-minutes'] }))
      .toEqual({ expert: { id: 'e1', path: 'C:/x/presets/e1.json' } })
    expect(experts.update).toHaveBeenCalledWith({ id: 'e1', name: 'E1 改名', description: '', persona: { prefix: 'p2' }, tools: {}, skills: ['meeting-minutes'] })
    expect(experts.create).not.toHaveBeenCalled()
  })

  it('不存在 ⇒ 输入类错误（400），不静默新建', async () => {
    const experts = {
      create: vi.fn(async () => ''),
      update: vi.fn(async () => ''),
      remove: vi.fn(() => true),
      read: vi.fn(() => undefined),
    }
    const execute = createConsoleExecutor({ store: createCapabilityStore(seed), experts })
    await expect(execute('expert.update', { id: 'ghost', name: 'G' })).rejects.toMatchObject({ code: 'invalid-input' })
    expect(experts.update).not.toHaveBeenCalled()
  })
})

describe('office-console · 专家团 (team.*)', () => {
  const teamInput = {
    id: 'weekly-ops',
    name: '周报运营团',
    description: '三角协作',
    lead: 'weekly-report-assistant',
    roles: [{ name: '数据分析', persona: '找趋势' }, { name: '撰写' }],
    strategy: 'parallel',
  }

  it('未注入 teams ⇒ dry-run（不真写）', async () => {
    const execute = createConsoleExecutor({ store: createCapabilityStore(seed) })
    expect(await execute('team.create', teamInput))
      .toEqual({ dryRun: true, action: 'team.create', id: 'weekly-ops' })
    expect(await execute('team.remove', { id: 'weekly-ops' }))
      .toEqual({ dryRun: true, action: 'team.remove', id: 'weekly-ops' })
  })

  it('注入 teams ⇒ 建团把角色规整后交给 create', async () => {
    const teams = { create: vi.fn(async () => 'C:/x/teams/weekly-ops.json'), update: vi.fn(async () => ''), remove: vi.fn(() => true), read: vi.fn(() => undefined) }
    const execute = createConsoleExecutor({ store: createCapabilityStore(seed), teams })
    expect(await execute('team.create', teamInput))
      .toEqual({ team: { id: 'weekly-ops', path: 'C:/x/teams/weekly-ops.json' } })
    expect(teams.create).toHaveBeenCalledWith({
      id: 'weekly-ops', name: '周报运营团', description: '三角协作', lead: 'weekly-report-assistant',
      roles: [{ name: '数据分析', persona: '找趋势' }, { name: '撰写' }], strategy: 'parallel',
    })
  })

  it('非法定义（无角色 / 坏 id）⇒ 输入类错误', async () => {
    const teams = { create: vi.fn(async () => ''), update: vi.fn(async () => ''), remove: vi.fn(() => true), read: vi.fn(() => undefined) }
    const execute = createConsoleExecutor({ store: createCapabilityStore(seed), teams })
    await expect(execute('team.create', { ...teamInput, roles: [] })).rejects.toMatchObject({ code: 'invalid-input' })
    await expect(execute('team.create', { ...teamInput, id: 'BAD' })).rejects.toMatchObject({ code: 'invalid-input' })
    expect(teams.create).not.toHaveBeenCalled()
  })

  it('team.update 对不存在的团报输入类错误（不静默新建）', async () => {
    const teams = { create: vi.fn(async () => ''), update: vi.fn(async () => ''), remove: vi.fn(() => true), read: vi.fn(() => undefined) }
    const execute = createConsoleExecutor({ store: createCapabilityStore(seed), teams })
    await expect(execute('team.update', teamInput)).rejects.toMatchObject({ code: 'invalid-input' })
    expect(teams.update).not.toHaveBeenCalled()
  })

  it('team.export 回可移植包（含完整角色）', async () => {
    const teams = {
      create: vi.fn(async () => ''), update: vi.fn(async () => ''), remove: vi.fn(() => true),
      read: vi.fn(() => ({ ...teamInput, roles: [{ name: '数据分析', persona: '找趋势' }], strategy: 'parallel' as const })),
    }
    const execute = createConsoleExecutor({ store: createCapabilityStore(seed), teams })
    const result = await execute('team.export', { id: 'weekly-ops' }) as { bundle: { kind: string; version: number; team: { id: string } } }
    expect(result.bundle.kind).toBe('fom-team')
    expect(result.bundle.version).toBe(1)
    expect(result.bundle.team.id).toBe('weekly-ops')
  })

  it('team.import：不存在 ⇒ create；已存在 ⇒ update（覆盖）', async () => {
    const bundle = { kind: 'fom-team', version: 1, team: { ...teamInput, roles: [{ name: '数据分析' }] } }
    const fresh = { create: vi.fn(async () => 'C:/x/teams/weekly-ops.json'), update: vi.fn(async () => ''), remove: vi.fn(() => true), read: vi.fn(() => undefined) }
    const executeFresh = createConsoleExecutor({ store: createCapabilityStore(seed), teams: fresh })
    expect(await executeFresh('team.import', { bundle })).toEqual({ team: { id: 'weekly-ops', path: 'C:/x/teams/weekly-ops.json' } })
    expect(fresh.create).toHaveBeenCalledTimes(1)
    expect(fresh.update).not.toHaveBeenCalled()

    const existing = { create: vi.fn(async () => ''), update: vi.fn(async () => 'C:/x/teams/weekly-ops.json'), remove: vi.fn(() => true), read: vi.fn(() => ({ ...teamInput, roles: [{ name: '旧' }], strategy: 'parallel' as const })) }
    const executeExisting = createConsoleExecutor({ store: createCapabilityStore(seed), teams: existing })
    expect(await executeExisting('team.import', { bundle })).toEqual({ team: { id: 'weekly-ops', path: 'C:/x/teams/weekly-ops.json' } })
    expect(existing.update).toHaveBeenCalledTimes(1)
    expect(existing.create).not.toHaveBeenCalled()
  })

  it('team.import：坏包 ⇒ 输入类错误（400），不调端口', async () => {
    const teams = { create: vi.fn(async () => ''), update: vi.fn(async () => ''), remove: vi.fn(() => true), read: vi.fn(() => undefined) }
    const execute = createConsoleExecutor({ store: createCapabilityStore(seed), teams })
    await expect(execute('team.import', { bundle: { kind: 'fom-team', version: 1, team: { id: 'x', name: 'X', roles: [] } } }))
      .rejects.toMatchObject({ code: 'invalid-input' })
    expect(teams.create).not.toHaveBeenCalled()
  })
})

describe('office-console · 装卸开关（installer.set）', () => {
  it('未注入 ⇒ dry-run（不写）', async () => {
    const execute = createConsoleExecutor({ store: createCapabilityStore(seed) })
    expect(await execute('installer.set', { enabled: true }))
      .toEqual({ dryRun: true, action: 'installer.set', enabled: true })
  })

  it('注入 ⇒ 写 profile patch 并回读值', async () => {
    const set = vi.fn((enabled: boolean) => enabled)
    const execute = createConsoleExecutor({ store: createCapabilityStore(seed), installerSetting: { set } })
    expect(await execute('installer.set', { enabled: true })).toEqual({ installer: { enabled: true } })
    expect(set).toHaveBeenCalledWith(true)
  })

  it('非法载荷 ⇒ 输入类错误（400）', async () => {
    const execute = createConsoleExecutor({ store: createCapabilityStore(seed), installerSetting: { set: vi.fn(() => false) } })
    await expect(execute('installer.set', { enabled: 'yes' })).rejects.toMatchObject({ code: 'invalid-input' })
  })
})

describe('office-console · 连接器探活动作（connector.test）', () => {
  it('未注入 ⇒ dry-run', async () => {
    const execute = createConsoleExecutor({ store: createCapabilityStore(seed) })
    expect(await execute('connector.test', { slug: 'x' }))
      .toEqual({ dryRun: true, action: 'connector.test', slug: 'x' })
  })

  it('注入 ⇒ 返回探活结果', async () => {
    const connectorTest = vi.fn(async () => ({ ok: true, transport: 'stdio', tools: ['ping'], ms: 12 }))
    const execute = createConsoleExecutor({ store: createCapabilityStore(seed), connectorTest })
    expect(await execute('connector.test', { slug: 'x' }))
      .toEqual({ connector: { ok: true, transport: 'stdio', tools: ['ping'], ms: 12 } })
    expect(connectorTest).toHaveBeenCalledWith('x')
  })

  it('缺 slug ⇒ 输入类错误', async () => {
    const execute = createConsoleExecutor({ store: createCapabilityStore(seed), connectorTest: vi.fn() })
    await expect(execute('connector.test', {})).rejects.toMatchObject({ code: 'invalid-input' })
  })
})

describe('office-console · 导入/导出（C4e）', () => {
  it('未注入 ⇒ dry-run', async () => {
    const execute = createConsoleExecutor({ store: createCapabilityStore(seed) })
    expect(await execute('skill.export', { slug: 's' })).toEqual({ dryRun: true, action: 'skill.export', slug: 's' })
    expect(await execute('expert.export', { id: 'e1' })).toEqual({ dryRun: true, action: 'expert.export', id: 'e1' })
  })

  it('skill.export 读受管技能 → 包', async () => {
    const skills = { create: vi.fn(() => ''), update: vi.fn(() => ''), remove: vi.fn(() => true), read: vi.fn(() => ({ slug: 's', name: 'N', description: 'D', body: 'B' })) }
    const execute = createConsoleExecutor({ store: createCapabilityStore(seed), skills })
    expect(await execute('skill.export', { slug: 's' })).toEqual({ bundle: { kind: 'fom-skill', version: 1, slug: 's', name: 'N', description: 'D', body: 'B' } })
  })

  it('skill.export 不存在 ⇒ 抛', async () => {
    const execute = createConsoleExecutor({ store: createCapabilityStore(seed), skills: { create: vi.fn(() => ''), update: vi.fn(() => ''), remove: vi.fn(() => true), read: vi.fn(() => undefined) } })
    await expect(execute('skill.export', { slug: 'nope' })).rejects.toThrow(/技能不存在/)
  })

  it('skill.import 合法包 ⇒ 写入；非法包 ⇒ 响亮拒', async () => {
    const skills = { create: vi.fn(() => 'C:/x/SKILL.md'), update: vi.fn(() => 'C:/x/SKILL.md'), remove: vi.fn(() => true), read: vi.fn(() => undefined) }
    const execute = createConsoleExecutor({ store: createCapabilityStore(seed), skills })
    const bundle = { kind: 'fom-skill', version: 1, slug: 's', name: 'N', description: 'D', body: 'B' }
    expect(await execute('skill.import', { bundle })).toEqual({ skill: { slug: 's', path: 'C:/x/SKILL.md' } })
    expect(skills.create).toHaveBeenCalledWith(bundle)
    await expect(execute('skill.import', { bundle: { kind: 'nope' } })).rejects.toThrow(/技能包非法/)
  })

  it('expert.export/import 往返', async () => {
    const experts = { create: vi.fn(async () => 'C:/x/presets/e1.json'), update: vi.fn(async () => 'C:/x/presets/e1.json'), remove: vi.fn(() => true), read: vi.fn(() => ({ id: 'e1', name: 'E1', description: 'D', persona: { prefix: 'p' }, tools: { enable: ['plan-mode'] }, skills: ['s'] })) }
    const execute = createConsoleExecutor({ store: createCapabilityStore(seed), experts })
    const exported = await execute('expert.export', { id: 'e1' }) as { bundle: unknown }
    expect(exported.bundle).toEqual({ kind: 'fom-expert', version: 1, id: 'e1', name: 'E1', description: 'D', persona: { prefix: 'p' }, tools: { enable: ['plan-mode'] }, skills: ['s'] })
    expect(await execute('expert.import', { bundle: exported.bundle })).toEqual({ expert: { id: 'e1', path: 'C:/x/presets/e1.json' } })
  })
})
