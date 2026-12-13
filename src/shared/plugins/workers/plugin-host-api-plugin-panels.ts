/** Host API 1.11 methods for opening a plugin panel (OR-7); its feature fills this in. */
import type { PluginHostMethodSpec } from './plugin-host-method-spec'
export const PLUGIN_PANEL_OPEN_API = {} as const satisfies Record<string, PluginHostMethodSpec>
