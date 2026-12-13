import { z } from 'zod'
import { lazyZodSchema } from '../../schema/lazy-zod-schema'
import {
  PLUGIN_HOST_TEXT_MAX_LENGTH,
  pluginWorkspaceIdSchema
} from './plugin-host-api-workspace-methods'
import { spec, ALL_SURFACES } from './plugin-host-method-spec'

/** Host API 1.11: every tab of a workspace, and switching to one. */

export const PLUGIN_TAB_LIST_LIMIT = 200
export const PLUGIN_TAB_LABEL_MAX_LENGTH = 512
export const PLUGIN_TAB_ID_MAX_LENGTH = PLUGIN_HOST_TEXT_MAX_LENGTH

export const pluginTabIdSchema = lazyZodSchema(() =>
  z.string().min(1).max(PLUGIN_TAB_ID_MAX_LENGTH)
)

const tabsListParams = lazyZodSchema(() =>
  z
    .strictObject({
      /** As `workspace.list` gives its id; default: the focused workspace. */
      workspaceId: pluginWorkspaceIdSchema.optional()
    })
    .optional()
)
export const pluginTabsListResultSchema = lazyZodSchema(() =>
  z.object({
    workspaceId: pluginWorkspaceIdSchema,
    /** The tab the focused group shows; null when the workspace has none. */
    activeTabId: pluginTabIdSchema.nullable(),
    tabs: z
      .array(
        z.object({
          tabId: pluginTabIdSchema,
          kind: z.enum(['terminal', 'chat', 'editor', 'browser', 'markdown', 'other']),
          /** What the tab bar shows: its custom label, else its label. */
          label: z.string().max(PLUGIN_TAB_LABEL_MAX_LENGTH),
          groupId: z.string().min(1).max(PLUGIN_TAB_ID_MAX_LENGTH),
          /** 0-based position in its group's tab bar. */
          index: z.number().int().nonnegative(),
          pinned: z.boolean(),
          /** Active in its group. */
          active: z.boolean(),
          /** Chats: the provider session id; null otherwise. */
          agentSessionId: z.string().min(1).max(PLUGIN_TAB_ID_MAX_LENGTH).nullable()
        })
      )
      .max(PLUGIN_TAB_LIST_LIMIT),
    truncated: z.boolean()
  })
)

const tabsActivateParams = lazyZodSchema(() =>
  z.strictObject({
    tabId: pluginTabIdSchema,
    /** As `workspace.list` gives its id; default: the tab's own workspace. */
    workspaceId: pluginWorkspaceIdSchema.optional()
  })
)
const tabsActivateResult = lazyZodSchema(() => z.object({ activated: z.literal(true) }))

export const PLUGIN_TABS_API = {
  'tabs.list': spec({
    summary:
      'Lists the tabs of a workspace (every kind, in tab-bar order, by group) with the labels the tab bar shows, and which one is active. Pass `workspaceId` to read a workspace that is not focused.',
    since: 11,
    scope: 'any-workspace',
    capability: 'workspace:read',
    mutation: false,
    surfaces: ALL_SURFACES,
    params: tabsListParams,
    result: pluginTabsListResultSchema
  }),
  'tabs.activate': spec({
    summary:
      'Selects a tab, switching to its workspace first if needed, as a click on it does; desktop app only.',
    since: 11,
    scope: 'desktop',
    capability: 'workspace:write',
    mutation: true,
    surfaces: ALL_SURFACES,
    params: tabsActivateParams,
    result: tabsActivateResult
  })
}
