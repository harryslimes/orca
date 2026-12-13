/** Host API 1.11: opens the chat or terminal agent a session names, in the window (OR-2). */
import { z } from 'zod'
import { lazyZodSchema } from '../../schema/lazy-zod-schema'
import { pluginAgentSessionIdSchema } from './plugin-host-api-panel-methods'
import { pluginWorkspaceIdSchema } from './plugin-host-api-workspace-methods'
import { spec, WORKER_ONLY, type PluginHostMethodSpec } from './plugin-host-method-spec'

const agentOpenParams = lazyZodSchema(() =>
  z.union([
    z.strictObject({
      /** As `orca agent list` prints it (`orca_session_id:…`), or agents.list's sessionId. */
      orcaSessionId: z.string().min(1).max(512)
    }),
    z.strictObject({
      /** The provider session id: `agents.list` `sessionId`, `agent.listSessions` `sessionId`. */
      sessionId: pluginAgentSessionIdSchema
    })
  ])
)
const agentOpenResult = lazyZodSchema(() =>
  z.object({
    opened: z.literal(true),
    workspaceId: pluginWorkspaceIdSchema,
    tabId: z.string().min(1).max(512),
    kind: z.enum(['chat', 'terminal'])
  })
)

export const PLUGIN_AGENT_OPEN_API = {
  'agent.open': spec({
    summary:
      'Switches the window to the workspace of a chat or terminal agent and selects its tab. Never sends anything to the agent or starts or wakes it; `action_failed` when no tab in the window shows it.',
    since: 11,
    scope: 'desktop',
    capability: 'agent:read',
    mutation: true,
    surfaces: WORKER_ONLY,
    params: agentOpenParams,
    result: agentOpenResult
  })
} satisfies Record<string, PluginHostMethodSpec>
