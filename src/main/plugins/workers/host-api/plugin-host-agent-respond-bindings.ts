import { z } from 'zod'
import { lazyZodSchema } from '../../../../shared/schema/lazy-zod-schema'
import { PLUGIN_HOST_API } from '../../../../shared/plugins/workers/plugin-host-api'
import { bind, type BoundPluginHostMethod } from './plugin-host-method-bind'
import { PluginHostCallError } from './plugin-host-call-scope'
import { pluginHostRenderer } from './plugin-host-runtime-call'

const pendingPromptAnswer = lazyZodSchema(() =>
  z.object({
    pending: z
      .object({
        promptId: z.string(),
        kind: z.enum(['approval', 'question']),
        title: z.string(),
        options: z.array(z.object({ id: z.string(), label: z.string() })),
        allowsText: z.boolean()
      })
      .nullable()
  })
)
const respondAnswer = lazyZodSchema(() =>
  z.object({ answered: z.boolean(), reason: z.string().optional() })
)

export const PLUGIN_AGENT_RESPOND_HANDLERS = {
  'agent.pendingPrompt': bind(
    PLUGIN_HOST_API['agent.pendingPrompt'],
    async ({ orcaSessionId }, ctx) => {
      const answer = pendingPromptAnswer.parse(
        await pluginHostRenderer(ctx.services).extension('agent.pendingPrompt', { orcaSessionId })
      )
      return answer
    }
  ),
  'agent.respond': bind(
    PLUGIN_HOST_API['agent.respond'],
    async ({ orcaSessionId, promptId, optionId, text }, ctx) => {
      ctx.scope.assertActive()
      const answer = respondAnswer.parse(
        await pluginHostRenderer(ctx.services).extension('agent.respond', {
          orcaSessionId,
          promptId,
          ...(optionId === undefined ? {} : { optionId }),
          ...(text === undefined ? {} : { text })
        })
      )
      if (!answer.answered) {
        throw new PluginHostCallError(
          'conflict',
          answer.reason ?? 'the prompt is no longer waiting'
        )
      }
      return { answered: true as const }
    }
  )
} satisfies Record<string, BoundPluginHostMethod>
