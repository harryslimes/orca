import type { PluginJsonValue } from '../../../../../../shared/plugins/workers/plugin-host-api-storage-schemas'
import { handlers as agentOpen } from './agent-open'
import { handlers as tabs } from './tabs'
import { handlers as settingsPages } from './settings-pages'
import { handlers as agentRespond } from './agent-respond'
import { handlers as uiState } from './ui-state'
import { handlers as projectOpen } from './project-open'
import { handlers as navigation } from './navigation'
import { handlers as sidebarActions } from './sidebar-actions'
import { handlers as appSettings } from './app-settings'
import { handlers as agentLaunch } from './agent-launch'
import { PluginViewExtensionError, type PluginViewExtensionHandlers } from './types'

const ALL_HANDLERS: PluginViewExtensionHandlers[] = [
  agentOpen,
  tabs,
  settingsPages,
  agentRespond,
  uiState,
  projectOpen,
  navigation,
  sidebarActions,
  appSettings,
  agentLaunch
]

export async function runPluginViewExtension(
  name: string,
  params: PluginJsonValue
): Promise<PluginJsonValue> {
  const handler = ALL_HANDLERS.find((map) => Object.hasOwn(map, name))?.[name]
  if (!handler) {
    throw new PluginViewExtensionError('action_unavailable', `No window extension named ${name}`)
  }
  return handler(params)
}
