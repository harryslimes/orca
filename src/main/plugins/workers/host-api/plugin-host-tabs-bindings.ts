/** Host API 1.11 handlers for listing, activating and watching tabs (OR-3); its feature fills this in. */
import type { BoundPluginHostMethod } from './plugin-host-method-bind'
export const PLUGIN_TABS_HANDLERS = {} satisfies Record<string, BoundPluginHostMethod>
