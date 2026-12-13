/** Host API 1.11 handlers for opening a plugin panel (OR-7); its feature fills this in. */
import type { BoundPluginHostMethod } from './plugin-host-method-bind'
export const PLUGIN_PANEL_OPEN_HANDLERS = {} satisfies Record<string, BoundPluginHostMethod>
