import type { KeybindingActionId, PluginKeybindingActionId } from '../../keybindings/types'
import { PLUGIN_SCHEMA_SINCE_V1 } from '../manifest/plugin-schema-field-docs'
import { PLUGIN_HOST_API_1_11_SINCE } from '../workers/plugin-host-api-1-11'

/** Closed renderer-owned actions prevent declarative aliases targeting component-private shortcuts. */
export const PLUGIN_COMMAND_ALIAS_ACTION_IDS = [
  'worktree.history.back',
  'worktree.history.forward',
  'sidebar.left.toggle',
  'sidebar.sleepingWorkspaces.toggle',
  'floatingWorkspace.maximize',
  'tab.rename',
  'workspace.rename',
  'workspace.openBoard',
  'view.tasks',
  'sidebar.right.toggle',
  'sidebar.explorer.toggle',
  'sidebar.search.toggle',
  'sidebar.sourceControl.toggle',
  'sidebar.checks.toggle',
  'sidebar.ports.toggle'
] as const satisfies readonly KeybindingActionId[]

export type PluginCommandAliasActionId = (typeof PLUGIN_COMMAND_ALIAS_ACTION_IDS)[number]

/** The release each action arrived in; engines.orca must cover every one a plugin uses. */
export const PLUGIN_COMMAND_ACTION_SINCE: Record<PluginCommandAliasActionId, string> = {
  'worktree.history.back': PLUGIN_SCHEMA_SINCE_V1,
  'worktree.history.forward': PLUGIN_SCHEMA_SINCE_V1,
  'sidebar.left.toggle': PLUGIN_SCHEMA_SINCE_V1,
  'sidebar.sleepingWorkspaces.toggle': PLUGIN_SCHEMA_SINCE_V1,
  'floatingWorkspace.maximize': PLUGIN_SCHEMA_SINCE_V1,
  'tab.rename': PLUGIN_SCHEMA_SINCE_V1,
  'workspace.rename': PLUGIN_SCHEMA_SINCE_V1,
  'workspace.openBoard': PLUGIN_SCHEMA_SINCE_V1,
  'view.tasks': PLUGIN_SCHEMA_SINCE_V1,
  'sidebar.right.toggle': PLUGIN_SCHEMA_SINCE_V1,
  'sidebar.explorer.toggle': PLUGIN_SCHEMA_SINCE_V1,
  'sidebar.search.toggle': PLUGIN_SCHEMA_SINCE_V1,
  'sidebar.sourceControl.toggle': PLUGIN_SCHEMA_SINCE_V1,
  'sidebar.checks.toggle': PLUGIN_SCHEMA_SINCE_V1,
  'sidebar.ports.toggle': PLUGIN_SCHEMA_SINCE_V1
}

/** Host API 1.11 adds these to `commands.run` only; they never become command aliases. */
const PLUGIN_HOST_API_1_11_RUNNABLE_ACTION_IDS = [
  'tab.nextAllTypes',
  'tab.previousAllTypes',
  'tab.nextSameType',
  'tab.previousSameType',
  'tab.previousRecent',
  'tab.nextTerminal',
  'tab.previousTerminal',
  'tab.close',
  'tab.reopenClosed',
  'tab.moveLeft',
  'tab.moveRight',
  'app.settings',
  'view.plugins',
  'dashboard.toggle',
  'worktree.palette',
  'worktree.quickOpen',
  'floatingTerminal.toggle',
  'floatingWorkspace.minimize',
  'sidebar.childWorkspaces.toggle',
  'editor.toggleChangesView',
  'pane.toggleMaximize',
  'view.workspaces',
  'view.activity',
  'view.automations',
  'view.artifacts',
  'view.skills',
  'view.mobile',
  'view.space',
  'zoom.in',
  'zoom.out',
  'zoom.reset',
  'app.forceReload',
  'view.automationsRuns',
  'workspaceCleanup.review',
  'sidebar.projects.collapseAll',
  'sidebar.projects.expandAll',
  'app.checkForUpdates',
  'sidebar.panel.vault',
  'sidebar.panel.workspaces',
  'sidebar.panel.prChecks',
  'sidebar.panel.botActivity',
  'sidebar.panel.botAutomations',
  'sidebar.panel.botConnectors',
  'sidebar.panel.botChats',
  'sidebar.panel.botPeople',
  'sidebar.serverGroups.collapseAll',
  'sidebar.serverGroups.expandAll',
  'sidebar.chats.expand',
  'sidebar.chats.collapse',
  'sidebar.groupBy.none',
  'sidebar.groupBy.workspace-status',
  'sidebar.groupBy.pr-status',
  'sidebar.groupBy.repo',
  'sidebar.sortBy.name',
  'sidebar.sortBy.smart',
  'sidebar.sortBy.recent',
  'sidebar.sortBy.repo',
  'sidebar.sortBy.manual'
] as const satisfies readonly KeybindingActionId[]

export const PLUGIN_RUNNABLE_ACTION_IDS = [
  ...PLUGIN_COMMAND_ALIAS_ACTION_IDS,
  ...PLUGIN_HOST_API_1_11_RUNNABLE_ACTION_IDS
] as const

export type PluginRunnableActionId = (typeof PLUGIN_RUNNABLE_ACTION_IDS)[number]

export const PLUGIN_RUNNABLE_ACTION_SINCE: Record<PluginRunnableActionId, string> = {
  ...PLUGIN_COMMAND_ACTION_SINCE,
  'tab.nextAllTypes': PLUGIN_HOST_API_1_11_SINCE,
  'tab.previousAllTypes': PLUGIN_HOST_API_1_11_SINCE,
  'tab.nextSameType': PLUGIN_HOST_API_1_11_SINCE,
  'tab.previousSameType': PLUGIN_HOST_API_1_11_SINCE,
  'tab.previousRecent': PLUGIN_HOST_API_1_11_SINCE,
  'tab.nextTerminal': PLUGIN_HOST_API_1_11_SINCE,
  'tab.previousTerminal': PLUGIN_HOST_API_1_11_SINCE,
  'tab.close': PLUGIN_HOST_API_1_11_SINCE,
  'tab.reopenClosed': PLUGIN_HOST_API_1_11_SINCE,
  'tab.moveLeft': PLUGIN_HOST_API_1_11_SINCE,
  'tab.moveRight': PLUGIN_HOST_API_1_11_SINCE,
  'app.settings': PLUGIN_HOST_API_1_11_SINCE,
  'view.plugins': PLUGIN_HOST_API_1_11_SINCE,
  'dashboard.toggle': PLUGIN_HOST_API_1_11_SINCE,
  'worktree.palette': PLUGIN_HOST_API_1_11_SINCE,
  'worktree.quickOpen': PLUGIN_HOST_API_1_11_SINCE,
  'floatingTerminal.toggle': PLUGIN_HOST_API_1_11_SINCE,
  'floatingWorkspace.minimize': PLUGIN_HOST_API_1_11_SINCE,
  'sidebar.childWorkspaces.toggle': PLUGIN_HOST_API_1_11_SINCE,
  'editor.toggleChangesView': PLUGIN_HOST_API_1_11_SINCE,
  'pane.toggleMaximize': PLUGIN_HOST_API_1_11_SINCE,
  'view.workspaces': PLUGIN_HOST_API_1_11_SINCE,
  'view.activity': PLUGIN_HOST_API_1_11_SINCE,
  'view.automations': PLUGIN_HOST_API_1_11_SINCE,
  'view.artifacts': PLUGIN_HOST_API_1_11_SINCE,
  'view.skills': PLUGIN_HOST_API_1_11_SINCE,
  'view.mobile': PLUGIN_HOST_API_1_11_SINCE,
  'view.space': PLUGIN_HOST_API_1_11_SINCE,
  'zoom.in': PLUGIN_HOST_API_1_11_SINCE,
  'zoom.out': PLUGIN_HOST_API_1_11_SINCE,
  'zoom.reset': PLUGIN_HOST_API_1_11_SINCE,
  'app.forceReload': PLUGIN_HOST_API_1_11_SINCE,
  'view.automationsRuns': PLUGIN_HOST_API_1_11_SINCE,
  'workspaceCleanup.review': PLUGIN_HOST_API_1_11_SINCE,
  'sidebar.projects.collapseAll': PLUGIN_HOST_API_1_11_SINCE,
  'sidebar.projects.expandAll': PLUGIN_HOST_API_1_11_SINCE,
  'app.checkForUpdates': PLUGIN_HOST_API_1_11_SINCE,
  'sidebar.panel.vault': PLUGIN_HOST_API_1_11_SINCE,
  'sidebar.panel.workspaces': PLUGIN_HOST_API_1_11_SINCE,
  'sidebar.panel.prChecks': PLUGIN_HOST_API_1_11_SINCE,
  'sidebar.panel.botActivity': PLUGIN_HOST_API_1_11_SINCE,
  'sidebar.panel.botAutomations': PLUGIN_HOST_API_1_11_SINCE,
  'sidebar.panel.botConnectors': PLUGIN_HOST_API_1_11_SINCE,
  'sidebar.panel.botChats': PLUGIN_HOST_API_1_11_SINCE,
  'sidebar.panel.botPeople': PLUGIN_HOST_API_1_11_SINCE,
  'sidebar.serverGroups.collapseAll': PLUGIN_HOST_API_1_11_SINCE,
  'sidebar.serverGroups.expandAll': PLUGIN_HOST_API_1_11_SINCE,
  'sidebar.chats.expand': PLUGIN_HOST_API_1_11_SINCE,
  'sidebar.chats.collapse': PLUGIN_HOST_API_1_11_SINCE,
  'sidebar.groupBy.none': PLUGIN_HOST_API_1_11_SINCE,
  'sidebar.groupBy.workspace-status': PLUGIN_HOST_API_1_11_SINCE,
  'sidebar.groupBy.pr-status': PLUGIN_HOST_API_1_11_SINCE,
  'sidebar.groupBy.repo': PLUGIN_HOST_API_1_11_SINCE,
  'sidebar.sortBy.name': PLUGIN_HOST_API_1_11_SINCE,
  'sidebar.sortBy.smart': PLUGIN_HOST_API_1_11_SINCE,
  'sidebar.sortBy.recent': PLUGIN_HOST_API_1_11_SINCE,
  'sidebar.sortBy.repo': PLUGIN_HOST_API_1_11_SINCE,
  'sidebar.sortBy.manual': PLUGIN_HOST_API_1_11_SINCE
}

const PLUGIN_COMMAND_ALIAS_ACTION_ID_SET = new Set<string>(PLUGIN_COMMAND_ALIAS_ACTION_IDS)
const PLUGIN_RUNNABLE_ACTION_ID_SET = new Set<string>(PLUGIN_RUNNABLE_ACTION_IDS)

export function isPluginCommandAliasActionId(value: string): value is PluginCommandAliasActionId {
  return PLUGIN_COMMAND_ALIAS_ACTION_ID_SET.has(value)
}

export function isPluginRunnableActionId(value: string): value is PluginRunnableActionId {
  return PLUGIN_RUNNABLE_ACTION_ID_SET.has(value)
}

export function pluginCommandKeybindingActionId(
  pluginKey: string,
  commandId: string
): PluginKeybindingActionId {
  return `plugin:${pluginKey}/${commandId}`
}
