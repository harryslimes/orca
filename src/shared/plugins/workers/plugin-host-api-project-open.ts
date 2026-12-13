/** Host API 1.11: opens a project's workspace in Orca (OR-11). */
import { z } from 'zod'
import { lazyZodSchema } from '../../schema/lazy-zod-schema'
import { PLUGIN_HOST_ID_MAX_LENGTH } from './plugin-host-api-workspace-methods'
import { spec, WORKER_ONLY, type PluginHostMethodSpec } from './plugin-host-method-spec'

const projectOpenParams = lazyZodSchema(() =>
  z.strictObject({
    /** As `project.list` gives it. */
    projectId: z.string().min(1).max(PLUGIN_HOST_ID_MAX_LENGTH)
  })
)
const projectOpenResult = lazyZodSchema(() =>
  z.object({
    opened: z.literal(true),
    /** The workspace opened, as `workspace.list` gives its id. */
    workspaceId: z.string().min(1).max(PLUGIN_HOST_ID_MAX_LENGTH)
  })
)

export const PLUGIN_PROJECT_OPEN_API = {
  'project.open': spec({
    summary:
      "Opens a project's most recently used workspace in Orca's window, wherever it lives (a paired Orca server's included), as a sidebar click does.",
    since: 11,
    scope: 'desktop',
    capability: 'workspace:write',
    mutation: true,
    surfaces: WORKER_ONLY,
    params: projectOpenParams,
    result: projectOpenResult
  })
} as const satisfies Record<string, PluginHostMethodSpec>
