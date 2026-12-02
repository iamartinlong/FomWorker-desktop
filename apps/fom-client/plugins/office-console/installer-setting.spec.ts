import { describe, expect, it } from 'vitest'
import { hasConsoleEntry, readInstallerFlag, upsertInstallerFlag } from './installer-setting.ts'

const BASE = `# user patch
- id: llm-pi-ai
  name: "@deepseek-ai/dsh-llm-pi-ai"
  config:
    providers:
      x:
        apiKeyEnv: X_KEY

- id: office-console
  name: '@office/console'
  config:
    operatorRole: owner
`

describe('office-console · 装卸开关：patch 文本手术', () => {
  it('读：缺条目 / 缺键 / true', () => {
    expect(readInstallerFlag('')).toBe(false)
    expect(readInstallerFlag(BASE)).toBe(false)
    expect(readInstallerFlag(upsertInstallerFlag(BASE, true))).toBe(true)
    expect(hasConsoleEntry(BASE)).toBe(true)
    expect(hasConsoleEntry('')).toBe(false)
  })

  it('写：只加一个键，其它内容一字不动', () => {
    const next = upsertInstallerFlag(BASE, true)
    expect(next).toContain('    operatorRole: owner')
    expect(next).toContain('    enableInstaller: true')
    expect(next).toContain('- id: llm-pi-ai')
    expect(readInstallerFlag(next)).toBe(true)
    // 再写 false ⇒ 原位替换，不重复加键
    const off = upsertInstallerFlag(next, false)
    expect((off.match(/enableInstaller:/gu) ?? [])).toHaveLength(1)
    expect(readInstallerFlag(off)).toBe(false)
  })

  it('写：条目不存在 ⇒ 追加一条最小条目', () => {
    const next = upsertInstallerFlag('- id: ui-chat\n  name: "@x/y"\n', true)
    expect(next).toContain('- id: office-console')
    expect(readInstallerFlag(next)).toBe(true)
    expect(next).toContain('- id: ui-chat')
  })

  it('写：条目没有 config ⇒ 补 config 块', () => {
    const next = upsertInstallerFlag("- id: office-console\n  name: '@office/console'\n", true)
    expect(next).toContain('  config:\n    enableInstaller: true')
    expect(readInstallerFlag(next)).toBe(true)
  })

  it('写：内联 config: {} ⇒ 展开', () => {
    const next = upsertInstallerFlag("- id: office-console\n  name: '@office/console'\n  config: {}\n", true)
    expect(next).toContain('  config:\n    enableInstaller: true')
    expect(readInstallerFlag(next)).toBe(true)
  })
})
