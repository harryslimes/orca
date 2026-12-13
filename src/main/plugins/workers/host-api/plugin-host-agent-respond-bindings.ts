/** Host API 1.11 handlers for answering an agent's approval or question (OR-8); its feature fills this in. */
import type { BoundPluginHostMethod } from './plugin-host-method-bind'
export const PLUGIN_AGENT_RESPOND_HANDLERS = {} satisfies Record<string, BoundPluginHostMethod>
