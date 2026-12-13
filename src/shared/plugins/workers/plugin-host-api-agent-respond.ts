import { z } from 'zod'
import { lazyZodSchema } from '../../schema/lazy-zod-schema'
import { isOrcaSessionId } from '../../agent-session/identity/orca-session-address'
import { spec, WORKER_ONLY } from './plugin-host-method-spec'

/** Host API 1.11: an agent's pending approval or question, and answering it (OR-8). */

export const PLUGIN_AGENT_PROMPT_TITLE_MAX = 2000
const PLUGIN_AGENT_PROMPT_OPTION_MAX = 100

const orcaSessionIdSchema = lazyZodSchema(() =>
  z
    .string()
    .max(128)
    .refine((id) => isOrcaSessionId(id), 'invalid Orca session id')
)

const agentPendingPromptParams = lazyZodSchema(() =>
  z.strictObject({
    /** As `orca agent list` gives it, without the `orca_session_id:` prefix. */
    orcaSessionId: orcaSessionIdSchema
  })
)
const agentPendingPromptResult = lazyZodSchema(() =>
  z.object({
    pending: z
      .object({
        /** What `agent.respond` takes. */
        promptId: z.string().min(1).max(256),
        kind: z.enum(['approval', 'question']),
        title: z.string().max(PLUGIN_AGENT_PROMPT_TITLE_MAX),
        options: z
          .array(
            z.object({
              id: z.string().min(1).max(1024),
              label: z.string().max(512)
            })
          )
          .max(PLUGIN_AGENT_PROMPT_OPTION_MAX),
        /** A free-text answer is accepted. */
        allowsText: z.boolean()
      })
      .nullable()
  })
)

const agentRespondParams = lazyZodSchema(() =>
  z
    .strictObject({
      orcaSessionId: orcaSessionIdSchema,
      promptId: z.string().min(1).max(256),
      optionId: z.string().min(1).max(1024).optional(),
      text: z
        .string()
        .min(1)
        .max(64 * 1024)
        .optional()
    })
    .refine(
      (params) => (params.optionId === undefined) !== (params.text === undefined),
      'give one of optionId or text'
    )
)
const agentRespondResult = lazyZodSchema(() => z.object({ answered: z.literal(true) }))

export const PLUGIN_AGENT_RESPOND_API = {
  'agent.pendingPrompt': spec({
    summary:
      "The approval or question the agent in this Orca chat is waiting on, with the options it offers and whether it takes a typed answer; `pending` is null when nothing waits. Get `orcaSessionId` from `orca agent list`. Only the chat's own prompt is read: a prompt in a chat on a paired server is read only when this desktop shows that chat.",
    since: 11,
    scope: 'any-workspace',
    capability: 'agent:respond',
    mutation: false,
    surfaces: WORKER_ONLY,
    params: agentPendingPromptParams,
    result: agentPendingPromptResult
  }),
  'agent.respond': spec({
    summary:
      "Answers the approval or question `agent.pendingPrompt` named, with one of its option ids or with `text` when it allows a typed answer, as the chat's own buttons would. Refused with `conflict` when the prompt is no longer waiting, for example when it was already answered.",
    since: 11,
    scope: 'any-workspace',
    capability: 'agent:respond',
    mutation: true,
    surfaces: WORKER_ONLY,
    params: agentRespondParams,
    result: agentRespondResult
  })
}
