/** Host API 1.11 methods for listing and running palette commands (OR-6). */
import { z } from 'zod'
import { lazyZodSchema } from '../../schema/lazy-zod-schema'
import { spec, WORKER_ONLY, type PluginHostMethodSpec } from './plugin-host-method-spec'

export const PLUGIN_COMMAND_LIST_LIMIT = 1000
export const PLUGIN_COMMAND_RESULT_MAX_BYTES = 256 * 1024
export const PLUGIN_COMMAND_EXECUTE_TIMEOUT_MS = 30_000

const jsonValue = lazyZodSchema(() => z.json())

const commandsListParams = lazyZodSchema(() => z.strictObject({}).optional())
const commandsListResult = lazyZodSchema(() =>
  z.object({
    commands: z
      .array(
        z.object({
          id: z.string().min(1).max(512),
          title: z.string().max(256),
          source: z.enum(['orca', 'plugin']),
          pluginKey: z.string().max(256).nullable(),
          callable: z.boolean()
        })
      )
      .max(PLUGIN_COMMAND_LIST_LIMIT)
  })
)

const commandsExecuteParams = lazyZodSchema(() =>
  z.strictObject({
    command: z.string().min(1).max(512),
    args: jsonValue.optional()
  })
)
const commandsExecuteResult = lazyZodSchema(() => z.object({ result: jsonValue.nullable() }))

export const PLUGIN_COMMAND_CATALOG_API = {
  'commands.list': spec({
    summary:
      "Lists Orca's built-in palette actions and every enabled plugin's worker commands, by palette title; `callable` marks a plugin command another plugin may run with `commands.execute` `args`.",
    since: 11,
    scope: 'desktop',
    capability: null,
    mutation: false,
    surfaces: WORKER_ONLY,
    params: commandsListParams,
    result: commandsListResult
  }),
  'commands.execute': spec({
    summary:
      "Runs a palette command: one of Orca's built-in actions (never a plugin's replacement of it), or another plugin's command as `plugin:<pluginKey>/<commandId>`. `args` and the returned result are allowed only for a plugin command its manifest marks `callableByPlugins`; a plugin can't run its own command this way.",
    since: 11,
    scope: 'desktop',
    capability: 'workspace:write',
    mutation: true,
    surfaces: WORKER_ONLY,
    params: commandsExecuteParams,
    result: commandsExecuteResult
  })
} satisfies Record<string, PluginHostMethodSpec>
