import { z } from 'zod'
import { lazyZodSchema } from '../../schema/lazy-zod-schema'
import { PLUGIN_HOST_ID_MAX_LENGTH } from './plugin-host-api-workspace-methods'
import { spec, WORKER_ONLY } from './plugin-host-method-spec'

/** Host API 1.11: folds a project in the Projects list, starts its remove flow, and sets whitelisted app settings. */

export const PLUGIN_APP_THEMES = ['light', 'dark', 'system'] as const

const hostId = lazyZodSchema(() => z.string().min(1).max(PLUGIN_HOST_ID_MAX_LENGTH))

const projectSetCollapsedParams = lazyZodSchema(() =>
  z.strictObject({
    /** The project, as `project.list` gives its id. */
    projectId: z.string().min(1).max(PLUGIN_HOST_ID_MAX_LENGTH),
    /** As `project.list` gives it; needed only when two hosts have the project. */
    hostId: hostId.optional(),
    /** True folds the project's group; false unfolds it. */
    collapsed: z.boolean()
  })
)
const projectRemoveParams = lazyZodSchema(() =>
  z.strictObject({
    projectId: z.string().min(1).max(PLUGIN_HOST_ID_MAX_LENGTH),
    hostId: hostId.optional()
  })
)
const projectSidebarResult = lazyZodSchema(() => z.object({ hostId }))
const appSettingsSetParams = lazyZodSchema(() =>
  z.strictObject({
    /** The only key a plugin can set so far. */
    key: z.literal('theme'),
    value: z.enum(PLUGIN_APP_THEMES)
  })
)
const appSettingsSetResult = lazyZodSchema(() => z.object({ key: z.literal('theme') }))

export const PLUGIN_SIDEBAR_ACTIONS_API = {
  'project.setCollapsed': spec({
    summary:
      "Folds or unfolds one project's group in this window's Projects list, as its header chevron does. Only the view changes; no workspace or agent is touched.",
    since: 11,
    scope: 'desktop',
    capability: 'workspace:write',
    mutation: true,
    surfaces: WORKER_ONLY,
    params: projectSetCollapsedParams,
    result: projectSidebarResult
  }),
  'project.remove': spec({
    summary:
      "Starts Orca's own Remove Project flow for a project, as its menu does. Orca asks the person to confirm first, so nothing is removed until they do.",
    since: 11,
    scope: 'desktop',
    capability: 'workspace:write',
    mutation: true,
    surfaces: WORKER_ONLY,
    params: projectRemoveParams,
    result: projectSidebarResult
  }),
  'appSettings.set': spec({
    summary:
      "Sets one of Orca's own app settings, applied as its Settings page applies it. Only the keys listed (`theme`: light, dark or system) can be set.",
    since: 11,
    scope: 'desktop',
    capability: 'workspace:write',
    mutation: true,
    surfaces: WORKER_ONLY,
    params: appSettingsSetParams,
    result: appSettingsSetResult
  })
} as const
