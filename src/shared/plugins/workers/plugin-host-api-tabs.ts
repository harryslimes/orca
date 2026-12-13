/** Host API 1.11 methods for listing, activating and watching tabs (OR-3); its feature fills this in. */
import type { PluginHostMethodSpec } from './plugin-host-method-spec'
export const PLUGIN_TABS_API = {} as const satisfies Record<string, PluginHostMethodSpec>
