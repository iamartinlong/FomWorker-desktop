import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { DISABLED_SKILLS_FILE, readDisabledSkills, writeDisabledSkills } from './disabled.ts'

describe('office-skills · 停用清单', () => {
  let dir: string
  beforeEach(() => { dir = mkdtempSync(join(tmpdir(), 'fom-disabled-')) })
  afterEach(() => { rmSync(dir, { recursive: true, force: true }) })

  it('写入去重排序，读回一致；缺文件/坏文件 ⇒ 空', () => {
    expect(readDisabledSkills(dir)).toEqual([])
    expect(writeDisabledSkills(dir, ['b', 'a', 'b', ''])).toEqual(['a', 'b'])
    expect(readDisabledSkills(dir)).toEqual(['a', 'b'])
    writeFileSync(join(dir, DISABLED_SKILLS_FILE), '{oops')
    expect(readDisabledSkills(dir)).toEqual([])
    writeFileSync(join(dir, DISABLED_SKILLS_FILE), JSON.stringify(['ok', 3, null]))
    expect(readDisabledSkills(dir)).toEqual(['ok'])
  })
})
