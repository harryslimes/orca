import { z } from 'zod'
import { lazyZodSchema } from '../../../../shared/schema/lazy-zod-schema'
import { PLUGIN_HOST_API } from '../../../../shared/plugins/workers/plugin-host-api'
import { bind, type BoundPluginHostMethod } from './plugin-host-method-bind'
import { pluginHostRenderer } from './plugin-host-runtime-call'

const agentOpenAnswer = lazyZodSchema(() =>
  z.object({
    opened: z.literal(true),
    workspaceId: z.string(),
    tabId: z.string(),
    kind: z.enum(['chat', 'terminal'])
  })
)

export const PLUGIN_AGENT_OPEN_HANDLERS = {
  'agent.open': bind(PLUGIN_HOST_API['agent.open'], async (params, ctx) => {
    ctx.scope.assertActive()
    const answer = await pluginHostRenderer(ctx.services).extension('agent.open', params)
    return agentOpenAnswer.parse(answer)
  })
} satisfies Record<string, BoundPluginHostMethod>
