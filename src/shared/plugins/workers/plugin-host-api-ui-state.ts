import { z } from 'zod'
import { lazyZodSchema } from '../../schema/lazy-zod-schema'
import { spec } from './plugin-host-method-spec'

/** Host API 1.11: what Orca's window shows now, read-only. */

const UI_STATE_VIEW_MAX = 64
const UI_STATE_TAB_MAX = 512

export const pluginUiStateSchema = lazyZodSchema(() =>
  z.object({
    /** The top-level view: `terminal`, `settings`, `tasks`, ... */
    view: z.string().max(UI_STATE_VIEW_MAX),
    leftSidebarOpen: z.boolean(),
    rightSidebarOpen: z.boolean(),
    /** The right sidebar tab as the store names it (`explorer`, `ports`, `plugin:...`). */
    rightSidebarTab: z.string().max(UI_STATE_TAB_MAX).nullable(),
    /** Null when this window has no floating workspace. */
    floatingWorkspaceMaximized: z.boolean().nullable(),
    /** The Settings page shown, when `view` is `settings`. */
    settingsPage: z.string().max(UI_STATE_VIEW_MAX).nullable()
  })
)

const uiStateParams = lazyZodSchema(() => z.strictObject({}).optional())

export const PLUGIN_UI_STATE_API = {
  'ui.readState': spec({
    summary:
      'The top-level view, whether the left and right sidebars are open, the right sidebar tab, whether the floating workspace is maximized, and the Settings page shown. Read-only; a plugin uses it to skip an action that is already done, such as opening a panel that is open.',
    since: 11,
    scope: 'desktop',
    capability: null,
    mutation: false,
    surfaces: ['worker', 'panel'],
    params: uiStateParams,
    result: pluginUiStateSchema
  })
} as const
