import { z } from 'zod'
import { PLUGIN_HOST_API } from '../../../../shared/plugins/workers/plugin-host-api'
import {
  PLUGIN_COMMAND_EXECUTE_TIMEOUT_MS,
  PLUGIN_COMMAND_LIST_LIMIT,
  PLUGIN_COMMAND_RESULT_MAX_BYTES
} from '../../../../shared/plugins/workers/plugin-host-api-command-catalog'
import {
  isPluginRunnableActionId,
  PLUGIN_RUNNABLE_ACTION_IDS,
  pluginCommandKeybindingActionId,
  type PluginRunnableActionId
} from '../../../../shared/plugins/contributions/plugin-command-actions'
import { getKeybindingDefinition } from '../../../../shared/keybindings/definitions'
import type { PluginJsonValue } from '../../../../shared/plugins/workers/plugin-host-api-storage-schemas'
import { bind, type PluginHostMethodContext } from './plugin-host-method-bind'
import { PluginHostCallError } from './plugin-host-call-scope'
import { pluginHostRenderer as renderer } from './plugin-host-runtime-call'
import { claimPluginReplacedActionRun } from '../../commands/plugin-command-replacement-deadline'
import {
  getPluginCommandCatalogSink,
  type PluginCommandCatalogSink
} from '../../commands/plugin-command-catalog-sink'

const api = PLUGIN_HOST_API

function catalogSink(): PluginCommandCatalogSink {
  const sink = getPluginCommandCatalogSink()
  if (!sink) {
    throw new PluginHostCallError('unavailable', "Orca's command palette is not available")
  }
  return sink
}

function invalid(message: string): PluginHostCallError {
  return new PluginHostCallError('invalid_params', message)
}

function builtInTitle(action: PluginRunnableActionId): string {
  return getKeybindingDefinition(action)?.title ?? action
}

async function withinTimeout<T>(work: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined
  const timeout = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(
      () =>
        reject(
          new PluginHostCallError(
            'timeout',
            `the command did not finish in ${PLUGIN_COMMAND_EXECUTE_TIMEOUT_MS / 1000} s`
          )
        ),
      PLUGIN_COMMAND_EXECUTE_TIMEOUT_MS
    )
  })
  try {
    return await Promise.race([work, timeout])
  } finally {
    clearTimeout(timer)
  }
}

async function runPluginCommand(
  sink: PluginCommandCatalogSink,
  command: string,
  args: PluginJsonValue | undefined,
  ctx: PluginHostMethodContext
): Promise<PluginJsonValue | null> {
  const entry = sink
    .list()
    .find(
      (candidate) =>
        pluginCommandKeybindingActionId(candidate.pluginKey, candidate.commandId) === command
    )
  if (!entry) {
    throw invalid('no command has this id')
  }
  if (entry.pluginKey === ctx.pluginId) {
    throw invalid('call your own handler directly')
  }
  if (!entry.callableByPlugins) {
    if (args !== undefined) {
      throw invalid('this command does not take arguments from other plugins')
    }
    await sink.invoke(entry.pluginKey, entry.commandId, undefined)
    return null
  }
  const value = await sink.invoke(entry.pluginKey, entry.commandId, args)
  if (value === undefined) {
    return null
  }
  const json = z.json().safeParse(value)
  if (!json.success) {
    return null
  }
  if (Buffer.byteLength(JSON.stringify(json.data)) > PLUGIN_COMMAND_RESULT_MAX_BYTES) {
    throw new PluginHostCallError('too_large', 'the command result is over 256 KiB')
  }
  return json.data
}

export const PLUGIN_COMMAND_CATALOG_HANDLERS = {
  'commands.list': bind(api['commands.list'], async () => {
    const sink = catalogSink()
    const builtIns = PLUGIN_RUNNABLE_ACTION_IDS.map((action) => ({
      id: action,
      title: builtInTitle(action),
      source: 'orca' as const,
      pluginKey: null,
      callable: false
    }))
    const plugins = sink.list().map((entry) => ({
      id: pluginCommandKeybindingActionId(entry.pluginKey, entry.commandId),
      title: entry.title,
      source: 'plugin' as const,
      pluginKey: entry.pluginKey,
      callable: entry.callableByPlugins
    }))
    return { commands: [...builtIns, ...plugins].slice(0, PLUGIN_COMMAND_LIST_LIMIT) }
  }),
  'commands.execute': bind(api['commands.execute'], async ({ command, args }, ctx) => {
    const sink = catalogSink()
    ctx.scope.assertActive()
    const result = await withinTimeout(
      isPluginRunnableActionId(command)
        ? runBuiltInAction(command, args, ctx)
        : runPluginCommand(sink, command, args, ctx)
    )
    return { result }
  })
}

async function runBuiltInAction(
  action: PluginRunnableActionId,
  args: PluginJsonValue | undefined,
  ctx: PluginHostMethodContext
): Promise<null> {
  if (args !== undefined) {
    throw invalid('only a plugin command that takes arguments can be given them')
  }
  claimPluginReplacedActionRun(ctx.pluginId, action)
  await renderer(ctx.services).runAction(action)
  return null
}
