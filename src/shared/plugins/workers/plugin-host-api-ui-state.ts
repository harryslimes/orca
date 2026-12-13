/** Host API 1.11 methods for reading UI state (OR-9); its feature fills this in. */
import type { PluginHostMethodSpec } from './plugin-host-method-spec'
export const PLUGIN_UI_STATE_API = {} as const satisfies Record<string, PluginHostMethodSpec>
