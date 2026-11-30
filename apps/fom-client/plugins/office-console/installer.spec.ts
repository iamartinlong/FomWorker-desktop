import { describe, expect, it, vi } from 'vitest'
import { createConnectorInstaller, createPluginManagerInstaller, type PluginManagerLike } from './installer.ts'

function fakePm(): PluginManagerLike {
  return {
    installBundle: vi.fn(async (spec: string) => ({ installed: spec })),
    removeBundle: vi.fn(async (spec: string) => ({ removed: spec })),
  }
}

describe('office-console · pluginManager 安装口（延迟解析）', () => {
  it('委托 install/remove 到 pluginManager', async () => {
    const pm = fakePm()
    const installer = createPluginManagerInstaller(() => pm)
    expect(await installer.install('@x/y')).toEqual({ installed: '@x/y' })
    expect(await installer.remove('@x/y')).toEqual({ removed: '@x/y' })
    expect(pm.installBundle).toHaveBeenCalledWith('@x/y')
    expect(pm.removeBundle).toHaveBeenCalledWith('@x/y')
  })

  it('建口时不取服务；解析不到只在动作发生时报错（不炸插件）', async () => {
    const installer = createPluginManagerInstaller(() => undefined)
    await expect(installer.install('@x/y')).rejects.toThrow(/pluginManager 服务不可用/u)
    await expect(installer.remove('@x/y')).rejects.toThrow(/pluginManager 服务不可用/u)
  })

  it('服务晚到也能用（apply 之后才就绪）', async () => {
    let pm: PluginManagerLike | undefined
    const installer = createPluginManagerInstaller(() => pm)
    await expect(installer.install('@x/y')).rejects.toThrow(/pluginManager/u)
    pm = fakePm()
    expect(await installer.install('@x/y')).toEqual({ installed: '@x/y' })
  })

  it('连接器装卸口同样延迟解析', async () => {
    const missing = createConnectorInstaller(() => undefined)
    await expect(missing.installBundle('@local/x')).rejects.toThrow(/pluginManager/u)
    const ready = createConnectorInstaller(fakePm)
    expect(await ready.installBundle('@local/x')).toEqual({ installed: '@local/x' })
    expect(await ready.removeBundle('@local/x')).toEqual({ removed: '@local/x' })
  })
})
