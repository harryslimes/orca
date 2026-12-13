/** Host API 1.11 methods for opening a plugin panel (OR-7). */
import { z } from 'zod'
import { lazyZodSchema } from '../../schema/lazy-zod-schema'
import { spec, WORKER_ONLY, type PluginHostMethodSpec } from './plugin-host-method-spec'

const PLUGIN_PANEL_ID_MAX_LENGTH = 128

const pluginPanelOpenParams = lazyZodSchema(() =>
  z.strictObject({
    pluginKey: z.string().min(1).max(512),
    panelId: z.string().min(1).max(PLUGIN_PANEL_ID_MAX_LENGTH)
  })
)
const pluginPanelOpenResult = lazyZodSchema(() => z.object({ opened: z.literal(true) }))

export const PLUGIN_PANEL_OPEN_API = {
  'plugin.openPanel': spec({
    summary:
      "Shows one of an enabled plugin's panels in Orca's right sidebar, by its plugin key and panel id. Fails when no enabled plugin contributes that panel, or when Orca has no window.",
    since: 11,
    scope: 'desktop',
    capability: 'workspace:write',
    mutation: true,
    surfaces: WORKER_ONLY,
    params: pluginPanelOpenParams,
    result: pluginPanelOpenResult
  })
} as const satisfies Record<string, PluginHostMethodSpec>
