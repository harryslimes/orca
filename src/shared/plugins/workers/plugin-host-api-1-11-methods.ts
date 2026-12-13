/** Host API 1.11 method stubs, spread into the method table as one object; owned by OR-0. */
import { PLUGIN_EDITOR_TYPOGRAPHY_API } from './plugin-host-api-editor-typography'
import { PLUGIN_AGENT_OPEN_API } from './plugin-host-api-agent-open'
import { PLUGIN_TABS_API } from './plugin-host-api-tabs'
import { PLUGIN_SETTINGS_PAGES_API } from './plugin-host-api-settings-pages'
import { PLUGIN_COMMAND_CATALOG_API } from './plugin-host-api-command-catalog'
import { PLUGIN_PANEL_OPEN_API } from './plugin-host-api-plugin-panels'
import { PLUGIN_AGENT_RESPOND_API } from './plugin-host-api-agent-respond'
import { PLUGIN_UI_STATE_API } from './plugin-host-api-ui-state'
import { PLUGIN_APP_INFO_API } from './plugin-host-api-app-info'
import { PLUGIN_PROJECT_OPEN_API } from './plugin-host-api-project-open'
import { PLUGIN_NAVIGATION_API } from './plugin-host-api-navigation'
import { PLUGIN_SIDEBAR_ACTIONS_API } from './plugin-host-api-sidebar-actions'

export const PLUGIN_HOST_API_1_11_METHODS = {
  ...PLUGIN_EDITOR_TYPOGRAPHY_API,
  ...PLUGIN_AGENT_OPEN_API,
  ...PLUGIN_TABS_API,
  ...PLUGIN_SETTINGS_PAGES_API,
  ...PLUGIN_COMMAND_CATALOG_API,
  ...PLUGIN_PANEL_OPEN_API,
  ...PLUGIN_AGENT_RESPOND_API,
  ...PLUGIN_UI_STATE_API,
  ...PLUGIN_APP_INFO_API,
  ...PLUGIN_PROJECT_OPEN_API,
  ...PLUGIN_NAVIGATION_API,
  ...PLUGIN_SIDEBAR_ACTIONS_API
} as const
