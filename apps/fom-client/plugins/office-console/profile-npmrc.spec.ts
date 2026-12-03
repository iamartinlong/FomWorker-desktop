import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { ensureProfileNpmrc, IGNORE_ROOT_CHECK } from './profile-npmrc.ts'

const dirs: string[] = []
function makeDir(): string {
  const dir = mkdtempSync(join(tmpdir(), 'fom-npmrc-'))
  dirs.push(dir)
  return dir
}

afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true })
})

describe('office-console · profile .npmrc', () => {
  it('不存在时创建，且只写一行', () => {
    const dir = makeDir()
    ensureProfileNpmrc(dir)
    expect(readFileSync(join(dir, '.npmrc'), 'utf8')).toBe(`${IGNORE_ROOT_CHECK}\n`)
  })

  it('已有该行 ⇒ 不重复写', () => {
    const dir = makeDir()
    ensureProfileNpmrc(dir)
    const once = readFileSync(join(dir, '.npmrc'), 'utf8')
    ensureProfileNpmrc(dir)
    expect(readFileSync(join(dir, '.npmrc'), 'utf8')).toBe(once)
  })

  it('保留已有配置（只追加）', () => {
    const dir = makeDir()
    writeFileSync(join(dir, '.npmrc'), 'registry=https://example.com/\n')
    ensureProfileNpmrc(dir)
    const text = readFileSync(join(dir, '.npmrc'), 'utf8')
    expect(text).toContain('registry=https://example.com/')
    expect(text).toContain(IGNORE_ROOT_CHECK)
    expect(text.split(/\r?\n/u).filter((line) => line === IGNORE_ROOT_CHECK)).toHaveLength(1)
  })
})
