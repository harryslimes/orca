import { z } from 'zod'
import { lazyZodSchema } from '../../schema/lazy-zod-schema'
import { pluginWorkspaceIdSchema } from './plugin-host-api-workspace-methods'
import { spec } from './plugin-host-method-spec'

/** Host API 1.11: the window's back/forward history, the one its titlebar arrows move through. */

/** The app keeps at most this many entries. */
export const PLUGIN_NAVIGATION_HISTORY_LIMIT = 50
const NAVIGATION_LABEL_MAX_LENGTH = 512
const WORKER_AND_PANEL = ['worker', 'panel'] as const

export const PLUGIN_NAVIGATION_PAGES = [
  'tasks',
  'task',
  'automations',
  'artifacts',
  'skills'
] as const

const navigationEntrySchema = lazyZodSchema(() =>
  z.discriminatedUnion('kind', [
    z.object({
      kind: z.literal('workspace'),
      /** As `workspace.list` gives it; null when the workspace is gone. */
      workspaceId: pluginWorkspaceIdSchema.nullable(),
      label: z.string().max(NAVIGATION_LABEL_MAX_LENGTH),
      /** False when the workspace is gone: back and forward skip it, as the arrows do. */
      available: z.boolean()
    }),
    z.object({
      kind: z.literal('page'),
      page: z.enum(PLUGIN_NAVIGATION_PAGES),
      label: z.string().max(NAVIGATION_LABEL_MAX_LENGTH),
      available: z.boolean()
    })
  ])
)

export const pluginNavigationHistorySchema = lazyZodSchema(() =>
  z.object({
    /** Oldest first. */
    entries: z.array(navigationEntrySchema).max(PLUGIN_NAVIGATION_HISTORY_LIMIT),
    /** The entry shown now (or behind Settings); -1 when the history is empty. */
    index: z.number().int().min(-1),
    /** Whether `navigation.back` would move: the back arrow is enabled, or Settings covers the view. */
    canGoBack: z.boolean(),
    canGoForward: z.boolean()
  })
)

const navigationStepParams = lazyZodSchema(() =>
  z
    .strictObject({
      /** How many entries to move; default 1. Stops early at either end. */
      steps: z.number().int().min(1).max(PLUGIN_NAVIGATION_HISTORY_LIMIT).optional()
    })
    .optional()
)

export const pluginNavigationStepResultSchema = lazyZodSchema(() =>
  z.object({
    /** Steps actually taken; 0 when there was nothing that way. */
    moved: z.number().int().nonnegative(),
    history: pluginNavigationHistorySchema
  })
)

const STEP_FIELDS = {
  since: 11,
  scope: 'desktop',
  capability: 'workspace:write',
  mutation: true,
  surfaces: WORKER_AND_PANEL,
  params: navigationStepParams,
  result: pluginNavigationStepResultSchema
} as const

export const PLUGIN_NAVIGATION_API = {
  'navigation.back': spec({
    summary:
      "Goes back in the window's history as the titlebar Back arrow does, `steps` times (default 1), skipping entries whose workspace is gone; when Settings is shown, the first step closes it. Returns how many steps it took and the history after. Desktop app only.",
    ...STEP_FIELDS
  }),
  'navigation.forward': spec({
    summary:
      "Goes forward in the window's history as the titlebar Forward arrow does, `steps` times (default 1). Returns how many steps it took and the history after. Desktop app only.",
    ...STEP_FIELDS
  }),
  'navigation.history': spec({
    summary:
      "The window's back/forward history: every entry (a workspace, or a page such as Tasks or Automations) with its label, the current index, and whether going back or forward would move. Workspaces, tasks and the Tasks, Automations, Artifacts and Skills pages are entries, as clicks record them; tabs and Settings are not.",
    since: 11,
    scope: 'desktop',
    capability: 'workspace:read',
    mutation: false,
    surfaces: WORKER_AND_PANEL,
    params: lazyZodSchema(() => z.strictObject({}).optional()),
    result: pluginNavigationHistorySchema
  })
}
