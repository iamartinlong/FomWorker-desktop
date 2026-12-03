import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import type { Context } from '@deepseek-ai/cordis'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { ACTIONS_ROUTE } from './actions-route.ts'
import { WRITE_ROUTE } from './console-actions.ts'
import { STATE_ROUTE } from './state-route.ts'
import { CATALOG_ROUTE, apply, createCatalogHandler, inject, name } from './index.ts'
import { createCatalogService } from '../office-catalog/catalog.ts'
import { createAuthzService } from '../office-authz/index.ts'

/** 让 apply 的落盘诊断写到临时 home，别污染真实的 `~/.dsh`。 */
const previousHome = process.env.DSH_HOME
let tempHome = ''
beforeAll(() => {
  tempHome = mkdtempSync(join(tmpdir(), 'fom-console-host-'))
  process.env.DSH_HOME = tempHome
})
afterAll(() => {
  if (previousHome === undefined) delete process.env.DSH_HOME
  else process.env.DSH_HOME = previousHome
  rmSync(tempHome, { recursive: true, force: true })
})

function fakeRes(): { response: ServerResponse; out: { status?: number; body?: string } } {
  const out: { status?: number; body?: string } = {}
  const response = {
    writeHead: (status: number) => { out.status = status; return response },
    end: (body?: string) => { out.body = body },
  }
  return { response: response as unknown as ServerResponse, out }
}

/** 假 ctx：`get` 按表；`inject` 立即回调；`effect` 执行并把 disposer 收进数组。 */
function makeCtx(services: Record<string, unknown>): {
  ctx: Context
  disposers: (() => void)[]
  logger: { warn: ReturnType<typeof vi.fn>; info: ReturnType<typeof vi.fn>; error: ReturnType<typeof vi.fn> }
} {
  const disposers: (() => void)[] = []
  const logger = { warn: vi.fn(), info: vi.fn(), error: vi.fn() }
  const ctx: Record<string, unknown> = {
    get: (key: string) => services[key],
    effect: (setup: () => (() => void) | void) => {
      const dispose = setup()
      if (typeof dispose === 'function') disposers.push(dispose as () => void)
      return dispose
    },
    logger: () => logger,
  }
  ctx.inject = (_services: string[], callback: (scope: unknown) => void) => callback(ctx)
  return { ctx: ctx as unknown as Context, disposers, logger }
}

const webServer = (routes: string[]): unknown => ({
  register: (route: { path: string }) => {
    routes.push(route.path)
    return () => { const i = routes.indexOf(route.path); if (i >= 0) routes.splice(i, 1) }
  },
})

const connection = (writes: string[]): unknown => ({
  fetch: {
    register: (route: { path: string }) => {
      writes.push(route.path)
      return () => { const i = writes.indexOf(route.path); if (i >= 0) writes.splice(i, 1); return Promise.resolve() }
    },
  },
})

describe('office-console host · 只读目录路由', () => {
  const catalog = createCatalogService()
  const handler = createCatalogHandler(catalog)

  it('GET 返回目录 JSON', () => {
    const { response, out } = fakeRes()
    handler({ method: 'GET' } as IncomingMessage, response)
    expect(out.status).toBe(200)
    expect(JSON.parse(out.body ?? '{}').entries.some((e: { id: string }) => e.id === 'skill:meeting-minutes')).toBe(true)
  })

  it('非 GET 一律 405', () => {
    const { response, out } = fakeRes()
    handler({ method: 'POST' } as IncomingMessage, response)
    expect(out.status).toBe(405)
  })
})

describe('office-console host · 接线', () => {
  it('常量：name / inject（两依赖）', () => {
    expect(name).toBe('office-console')
    expect(inject).toEqual(['officeCatalog', 'officeAuthz'])
  })

  it('apply 挂两条只读路由 + 一条认证写路由，卸载撤掉', async () => {
    const readRoutes: string[] = []
    const writeRoutes: string[] = []
    const { ctx, disposers } = makeCtx({
      officeCatalog: createCatalogService(),
      officeAuthz: createAuthzService(),
      webServer: webServer(readRoutes),
      connection: connection(writeRoutes),
    })
    apply(ctx, { operatorRole: 'owner' })
    expect(readRoutes).toContain(CATALOG_ROUTE)
    expect(readRoutes).toContain(ACTIONS_ROUTE)
    expect(readRoutes).toContain(STATE_ROUTE)
    expect(writeRoutes).toContain(WRITE_ROUTE)
    for (const dispose of disposers) dispose()
    await Promise.resolve()
    await Promise.resolve()
    expect(readRoutes).toEqual([])
    expect(writeRoutes).toEqual([])
  })

  it('webServer/connection 不在（CLI 形态）时不抛', () => {
    const { ctx } = makeCtx({ officeCatalog: createCatalogService(), officeAuthz: createAuthzService() })
    expect(() => apply(ctx, { operatorRole: 'owner' })).not.toThrow()
  })

  it('enableInstaller 开但 pluginManager 不在 ⇒ 降级不抛，路由照挂（B1 回归）', () => {
    const readRoutes: string[] = []
    const writeRoutes: string[] = []
    const { ctx, logger } = makeCtx({
      officeCatalog: createCatalogService(),
      officeAuthz: createAuthzService(),
      webServer: webServer(readRoutes),
      connection: connection(writeRoutes),
    })
    expect(() => apply(ctx, { operatorRole: 'owner', enableInstaller: true })).not.toThrow()
    expect(readRoutes).toContain(CATALOG_ROUTE)
    expect(readRoutes).toContain(ACTIONS_ROUTE)
    expect(readRoutes).toContain(STATE_ROUTE)
    expect(writeRoutes).toContain(WRITE_ROUTE)
    expect(logger.warn).toHaveBeenCalledWith(expect.stringContaining('pluginManager'))
    const log = readFileSync(join(tempHome, 'logs', 'office-console.log'), 'utf8')
    expect(log).toContain('apply: enableInstaller=true')
    expect(log).toContain('resolve pluginManager=missing')
  })

  it('enableInstaller 开且 pluginManager 在 ⇒ 不告警', () => {
    const { ctx, logger } = makeCtx({
      officeCatalog: createCatalogService(),
      officeAuthz: createAuthzService(),
      pluginManager: { installBundle: async () => ({}), removeBundle: async () => ({}) },
    })
    expect(() => apply(ctx, { operatorRole: 'owner', enableInstaller: true })).not.toThrow()
    expect(logger.warn).not.toHaveBeenCalled()
  })

  it('enableInstaller 开且有 profileContext ⇒ 幂等补 .npmrc（pnpm add <目录> 放行）', () => {
    const profileDir = join(tempHome, 'profile')
    mkdirSync(profileDir, { recursive: true })
    const { ctx } = makeCtx({
      officeCatalog: createCatalogService(),
      officeAuthz: createAuthzService(),
      profileContext: { dir: profileDir },
    })
    apply(ctx, { operatorRole: 'owner', enableInstaller: true })
    apply(ctx, { operatorRole: 'owner', enableInstaller: true })
    const text = readFileSync(join(profileDir, '.npmrc'), 'utf8')
    expect(text).toContain('ignore-workspace-root-check=true')
    expect(text.split(/\r?\n/u).filter((line) => line === 'ignore-workspace-root-check=true')).toHaveLength(1)
  })

  it('officeCatalog 缺失时响亮抛', () => {
    const { ctx } = makeCtx({ officeAuthz: createAuthzService() })
    expect(() => apply(ctx, { operatorRole: 'owner' })).toThrow(/officeCatalog/)
  })

  it('officeAuthz 缺失时响亮抛', () => {
    const { ctx } = makeCtx({ officeCatalog: createCatalogService() })
    expect(() => apply(ctx, { operatorRole: 'owner' })).toThrow(/officeAuthz/)
  })

  it('operatorRole 非法时响亮抛', () => {
    const { ctx } = makeCtx({ officeCatalog: createCatalogService(), officeAuthz: createAuthzService() })
    expect(() => apply(ctx, { operatorRole: 'superuser' })).toThrow(/operatorRole/)
  })
})

describe('office-console host · 装卸开关端到端（真 patch 文件）', () => {
  it('owner 写 installer.set ⇒ patch 落盘；state 回读 configured/restartRequired', async () => {
    const profileDir = join(tempHome, 'profiles', 'desktop')
    mkdirSync(profileDir, { recursive: true })
    const patchPath = join(profileDir, 'cordis.patch.yml')
    writeFileSync(patchPath, [
      '# user patch',
      '- id: office-console',
      "  name: '@office/console'",
      '  config:',
      '    operatorRole: owner',
      '',
    ].join('\n'))

    const webRoutes: { path: string; handler: (req: IncomingMessage, res: ServerResponse) => void }[] = []
    const fetches: { path: string; fetch: (request: Request) => Promise<Response> }[] = []
    const services = {
      officeCatalog: createCatalogService(),
      officeAuthz: createAuthzService(),
      profileContext: { dir: profileDir },
    }
    const { ctx } = makeCtx({
      ...services,
      webServer: {
        register: (route: { path: string; handler: (req: IncomingMessage, res: ServerResponse) => void }) => {
          webRoutes.push(route)
          return () => { const i = webRoutes.indexOf(route); if (i >= 0) webRoutes.splice(i, 1) }
        },
      },
      connection: {
        fetch: {
          register: (route: { path: string; fetch: (request: Request) => Promise<Response> }) => {
            fetches.push(route)
            return () => { const i = fetches.indexOf(route); if (i >= 0) fetches.splice(i, 1) }
          },
        },
      },
    })
    apply(ctx, { operatorRole: 'owner', enableInstaller: false })

    const write = fetches.find((route) => route.path === WRITE_ROUTE)
    expect(write).toBeDefined()
    const res = await write!.fetch(new Request('http://x', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ action: 'installer.set', payload: { enabled: true } }),
    }))
    expect(res.status).toBe(200)
    const body = await res.json() as { status: string; value: { installer: { enabled: boolean } } }
    expect(body.status).toBe('done')
    expect(body.value.installer.enabled).toBe(true)

    const text = readFileSync(patchPath, 'utf8')
    expect(text).toContain('    operatorRole: owner')
    expect(text).toContain('    enableInstaller: true')

    const state = webRoutes.find((route) => route.path === STATE_ROUTE)
    expect(state).toBeDefined()
    const { response, out } = fakeRes()
    state!.handler({ method: 'GET' } as IncomingMessage, response)
    const stateBody = JSON.parse(out.body ?? '{}') as {
      installer?: { enabled: boolean; configured: boolean; restartRequired: boolean }
      installerEnabled: boolean
    }
    expect(stateBody.installerEnabled).toBe(false)
    expect(stateBody.installer).toEqual({ enabled: false, configured: true, restartRequired: true })
  })
})
