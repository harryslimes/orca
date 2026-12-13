import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { PLUGIN_COMMAND_CATALOG_HANDLERS } from './plugin-host-command-catalog-bindings'
import {
  setPluginCommandCatalogSink,
  type PluginCommandCatalogSink
} from '../../commands/plugin-command-catalog-sink'
import type { PluginHostMethodContext } from './plugin-host-method-bind'
import type { PluginHostServices } from './plugin-host-method-bindings'

const invoke = vi.fn(async (): Promise<unknown> => ({ echoed: true }))
const sink: PluginCommandCatalogSink = {
  list: () => [
    { pluginKey: 'local.probe-a', commandId: 'a.own', title: 'A: own', callableByPlugins: false },
    {
      pluginKey: 'local.probe-b',
      commandId: 'b.plain',
      title: 'B: plain',
      callableByPlugins: false
    },
    { pluginKey: 'local.probe-b', commandId: 'b.open', title: 'B: open', callableByPlugins: true }
  ],
  invoke
}

async function execute(command: string, args?: unknown, pluginId = 'local.probe-a') {
  const ctx: PluginHostMethodContext = {
    pluginId,
    surface: 'worker',
    // oxlint-disable-next-line typescript/consistent-type-assertions -- SAFETY: this command path never reads services
    services: {} as PluginHostServices,
    scope: { assertActive: () => {} }
  }
  const prepared = PLUGIN_COMMAND_CATALOG_HANDLERS['commands.execute'].prepare(
    args === undefined ? { command } : { command, args }
  )
  if (!prepared.ok) {
    throw new Error(prepared.issue)
  }
  return prepared.execute(ctx)
}

describe('commands.execute plugin targets', () => {
  beforeEach(() => {
    invoke.mockClear()
    setPluginCommandCatalogSink(sink)
  })
  afterEach(() => setPluginCommandCatalogSink(null))

  it('runs only callableByPlugins commands of other plugins, telling them the caller', async () => {
    await expect(execute('plugin:local.probe-b/b.plain')).rejects.toMatchObject({
      code: 'not_permitted'
    })
    await expect(execute('plugin:local.probe-b/b.plain', { x: 1 })).rejects.toMatchObject({
      code: 'not_permitted'
    })
    await expect(execute('plugin:local.probe-a/a.own')).rejects.toMatchObject({
      code: 'invalid_params'
    })
    await expect(
      execute('plugin:local.probe-b/b.open', undefined, 'local.probe-b')
    ).rejects.toMatchObject({ code: 'invalid_params' })
    expect(invoke).not.toHaveBeenCalled()

    await expect(execute('plugin:local.probe-b/b.open', { x: 1 })).resolves.toEqual({
      value: { result: { echoed: true } }
    })
    expect(invoke).toHaveBeenCalledExactlyOnceWith(
      'local.probe-b',
      'b.open',
      { x: 1 },
      'local.probe-a'
    )
  })
})
