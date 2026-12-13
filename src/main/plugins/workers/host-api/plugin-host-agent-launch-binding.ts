import { z } from 'zod'
import { lazyZodSchema } from '../../../../shared/schema/lazy-zod-schema'
import { PLUGIN_HOST_API } from '../../../../shared/plugins/workers/plugin-host-api'
import { parsePluginRuntimeWorkspaceId } from './plugin-runtime-workspace-id'
import { bind, type BoundPluginHostMethod } from './plugin-host-method-bind'
import { PluginHostCallError } from './plugin-host-call-scope'
import {
  pluginHostEffect as effect,
  pluginHostRenderer as renderer,
  pluginWorkspaceSelector as workspaceSelector
} from './plugin-host-runtime-call'
import { recordPluginOpenedTerminal } from './plugin-opened-terminals'

const api = PLUGIN_HOST_API

const agentLaunchAnswer = lazyZodSchema(() =>
  z.object({
    outcome: z.object({ kind: z.enum(['terminal', 'structured']), handle: z.string() }),
    prompt: z.object({ outcome: z.string() }).optional()
  })
)
const agentLaunchReply = lazyZodSchema(() =>
  z.object({
    kind: z.enum(['chat', 'terminal']),
    terminalId: z.string().min(1).nullable()
  })
)

function failureDetail(error: unknown): string {
  if (error instanceof PluginHostCallError) {
    return error.detail ?? error.message
  }
  return error instanceof Error ? error.message : String(error)
}

export const PLUGIN_AGENT_LAUNCH_HANDLERS = {
  'agent.launch': bind(api['agent.launch'], async (params, ctx) => {
    const surface = params.kind ?? 'chat'
    const prompt = params.prompt?.trim() ? params.prompt : undefined
    const runtimeWorkspace = parsePluginRuntimeWorkspaceId(params.workspaceId)
    if (runtimeWorkspace) {
      // A paired server's workspace is opened in Orca's window, which starts the agent there.
      ctx.scope.assertActive()
      const answer = await renderer(ctx.services).extension('agent.launch', {
        workspaceId: runtimeWorkspace.worktreeId,
        executionHostId: runtimeWorkspace.hostId,
        agent: params.agent,
        kind: surface,
        ...(prompt ? { prompt } : {})
      })
      return agentLaunchReply.parse(answer)
    }
    const published = Promise.withResolvers<unknown>()
    const launch = effect(
      ctx,
      'agent.launch',
      {
        target: { kind: 'existing', worktree: workspaceSelector(params.workspaceId) },
        agent: params.agent,
        surface,
        ...(prompt ? { prompt: { text: prompt, delivery: 'submit' } } : {}),
        presentation: 'background',
        launchSource: 'plugin'
      },
      published.resolve
    )
    // The prompt can outlive the host call while the agent's composer opens.
    const { outcome } = agentLaunchAnswer.parse(await Promise.race([published.promise, launch]))
    // A plugin that lost approval, or a worker that cancelled, while the call ran gains no close
    // rights from it.
    ctx.scope.assertActive()
    const terminalId = outcome.kind === 'terminal' ? outcome.handle : null
    if (terminalId && !ctx.scope.signal?.aborted) {
      recordPluginOpenedTerminal(ctx.pluginId, terminalId)
    }
    if (prompt) {
      const logUndelivered = (detail = '') =>
        ctx.scope.log?.(`agent.launch: the prompt did not reach ${outcome.handle}${detail}`)
      void launch.then(
        (answer) => {
          if (agentLaunchAnswer.safeParse(answer).data?.prompt?.outcome !== 'handed-to-terminal') {
            logUndelivered()
          }
        },
        (error: unknown) => logUndelivered(`: ${failureDetail(error)}`)
      )
    }
    const kind: 'chat' | 'terminal' = outcome.kind === 'terminal' ? 'terminal' : 'chat'
    return { kind, terminalId }
  })
} satisfies Record<string, BoundPluginHostMethod>
