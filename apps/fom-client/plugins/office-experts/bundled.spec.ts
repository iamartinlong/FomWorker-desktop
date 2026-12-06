import { describe, expect, it } from 'vitest'
import { BUNDLED_EXPERTS, GENERAL_OFFICE_ID, bundledExpertName } from './bundled.ts'
import { composeExpert } from './compose.ts'
import { OFFICE_PERSONA_PREFIX } from './base.ts'

describe('office-experts · 随包专家', () => {
  it('「通用办公助手」是随包专家（id 固定）', () => {
    expect(BUNDLED_EXPERTS.map((expert) => expert.id)).toEqual([GENERAL_OFFICE_ID])
    expect(BUNDLED_EXPERTS[0]?.name).toBe('通用办公助手')
    expect(bundledExpertName(GENERAL_OFFICE_ID)).toBe('通用办公助手')
    expect(bundledExpertName('general-office-2')).toBeUndefined()
  })

  it('合成出的是办公基座（不是内核 standard 的编码 agent）', () => {
    const definition = composeExpert(BUNDLED_EXPERTS[0]!)
    expect(definition.id).toBe(GENERAL_OFFICE_ID)
    expect(definition.name).toBe('通用办公助手')
    const persona = definition.plugins.find((row) => row.id === 'persona')
    expect((persona?.config as { prefix?: string }).prefix).toBe(OFFICE_PERSONA_PREFIX)
    expect(JSON.stringify(definition)).not.toContain('{{')
  })

  it('随包专家不改基座（副本语义）', () => {
    const first = composeExpert(BUNDLED_EXPERTS[0]!)
    const second = composeExpert(BUNDLED_EXPERTS[0]!)
    expect(second.plugins).not.toBe(first.plugins)
    expect(BUNDLED_EXPERTS[0]?.persona).toEqual({})
  })
})
