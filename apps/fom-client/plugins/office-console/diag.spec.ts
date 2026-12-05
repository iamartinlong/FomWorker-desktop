import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createConsoleDiag } from './diag.ts'

const homes: string[] = []
function makeHome(): string {
  const dir = mkdtempSync(join(tmpdir(), 'fom-console-diag-'))
  homes.push(dir)
  return dir
}

afterEach(() => {
  vi.restoreAllMocks()
  for (const dir of homes.splice(0)) rmSync(dir, { recursive: true, force: true })
})

describe('office-console · 落盘诊断', () => {
  it('同时写 stderr 与 $DSH_HOME/logs/office-console.log', () => {
    const write = vi.spyOn(process.stderr, 'write').mockImplementation(() => true)
    const home = makeHome()
    createConsoleDiag(home)('hello')
    const text = readFileSync(join(home, 'logs', 'office-console.log'), 'utf8')
    expect(text).toContain('[office-console]')
    expect(text).toContain('hello')
    expect(write).toHaveBeenCalled()
  })

  it('落盘失败不抛（不影响主流程）', () => {
    vi.spyOn(process.stderr, 'write').mockImplementation(() => true)
    expect(() => createConsoleDiag(join('Z:', 'nope', '\0'))('x')).not.toThrow()
  })
})
