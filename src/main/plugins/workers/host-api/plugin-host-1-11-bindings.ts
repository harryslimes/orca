/** Host API 1.11 binding stubs, spread into the handler table as one object; owned by OR-0. */
import { PLUGIN_AGENT_OPEN_HANDLERS } from './plugin-host-agent-open-binding'
import { PLUGIN_TABS_HANDLERS } from './plugin-host-tabs-bindings'
import { PLUGIN_SETTINGS_PAGES_HANDLERS } from './plugin-host-settings-pages-bindings'
import { PLUGIN_COMMAND_CATALOG_HANDLERS } from './plugin-host-command-catalog-bindings'
import { PLUGIN_PANEL_OPEN_HANDLERS } from './plugin-host-plugin-panel-bindings'
import { PLUGIN_AGENT_RESPOND_HANDLERS } from './plugin-host-agent-respond-bindings'
import { PLUGIN_UI_STATE_HANDLERS } from './plugin-host-ui-state-bindings'
import { PLUGIN_APP_INFO_HANDLERS } from './plugin-host-app-info-bindings'
import { PLUGIN_PROJECT_OPEN_HANDLERS } from './plugin-host-project-open-bindings'
import { PLUGIN_NAVIGATION_HANDLERS } from './plugin-host-navigation-bindings'
import { PLUGIN_SIDEBAR_ACTION_HANDLERS } from './plugin-host-sidebar-action-bindings'

export const PLUGIN_HOST_API_1_11_HANDLERS = {
  ...PLUGIN_AGENT_OPEN_HANDLERS,
  ...PLUGIN_TABS_HANDLERS,
  ...PLUGIN_SETTINGS_PAGES_HANDLERS,
  ...PLUGIN_COMMAND_CATALOG_HANDLERS,
  ...PLUGIN_PANEL_OPEN_HANDLERS,
  ...PLUGIN_AGENT_RESPOND_HANDLERS,
  ...PLUGIN_UI_STATE_HANDLERS,
  ...PLUGIN_APP_INFO_HANDLERS,
  ...PLUGIN_PROJECT_OPEN_HANDLERS,
  ...PLUGIN_NAVIGATION_HANDLERS,
  ...PLUGIN_SIDEBAR_ACTION_HANDLERS
}
