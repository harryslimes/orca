import type { KeybindingDefinition } from './types'
import { platformBindings } from './definitions-support'

function runnable(
  id: KeybindingDefinition['id'],
  title: string,
  searchKeywords: string[]
): KeybindingDefinition {
  return {
    id,
    title,
    group: 'Global',
    scope: 'global',
    searchKeywords: ['shortcut', ...searchKeywords],
    defaultBindings: platformBindings([])
  }
}

/** Right-sidebar panels, Automations runs, cleanup review, project collapse, and updates: runnable from commands.run, no default keys. */
export const KEYBINDING_DEFINITION_MORE_ACTIONS: readonly KeybindingDefinition[] = [
  runnable('sidebar.panel.vault', 'Open agents in right sidebar', [
    'agents',
    'chats',
    'sessions',
    'history'
  ]),
  runnable('sidebar.panel.workspaces', 'Open attached worktrees in right sidebar', [
    'attached',
    'worktrees',
    'folder'
  ]),
  runnable('sidebar.panel.prChecks', 'Open PR checks in right sidebar', ['pr', 'checks', 'review']),
  runnable('sidebar.panel.botActivity', 'Open bot activity in right sidebar', [
    'bot',
    'home',
    'activity'
  ]),
  runnable('sidebar.panel.botAutomations', 'Open bot automations in right sidebar', [
    'bot',
    'automations'
  ]),
  runnable('sidebar.panel.botConnectors', 'Open connectors in right sidebar', [
    'bot',
    'connectors',
    'plug'
  ]),
  runnable('sidebar.panel.botChats', 'Open chats in right sidebar', [
    'bot',
    'chats',
    'conversations'
  ]),
  runnable('sidebar.panel.botPeople', 'Open people in right sidebar', [
    'bot',
    'people',
    'teammates',
    'access'
  ]),
  runnable('view.automationsRuns', 'Open automation runs', ['automations', 'runs', 'history']),
  runnable('workspaceCleanup.review', 'Review workspaces for cleanup', [
    'workspace',
    'cleanup',
    'review',
    'delete'
  ]),
  runnable('sidebar.projects.collapseAll', 'Collapse all projects', [
    'projects',
    'collapse',
    'fold'
  ]),
  runnable('sidebar.projects.expandAll', 'Expand all projects', ['projects', 'expand', 'unfold']),
  runnable('sidebar.serverGroups.collapseAll', 'Collapse all server groups', [
    'servers',
    'hosts',
    'collapse',
    'fold'
  ]),
  runnable('sidebar.serverGroups.expandAll', 'Expand all server groups', [
    'servers',
    'hosts',
    'expand',
    'unfold'
  ]),
  runnable('sidebar.chats.expand', 'Expand chats in sidebar', ['chats', 'expand', 'unfold']),
  runnable('sidebar.chats.collapse', 'Collapse chats in sidebar', ['chats', 'collapse', 'fold']),
  runnable('sidebar.groupBy.none', 'Group workspaces by None', ['group', 'workspace', 'options']),
  runnable('sidebar.groupBy.workspace-status', 'Group workspaces by Status', [
    'group',
    'workspace',
    'options'
  ]),
  runnable('sidebar.groupBy.pr-status', 'Group workspaces by PR', [
    'group',
    'workspace',
    'options'
  ]),
  runnable('sidebar.groupBy.repo', 'Group workspaces by Project', [
    'group',
    'workspace',
    'options'
  ]),
  runnable('sidebar.sortBy.name', 'Sort workspaces by Name', ['sort', 'workspace', 'options']),
  runnable('sidebar.sortBy.smart', 'Sort workspaces by Agent Activity', [
    'sort',
    'workspace',
    'options'
  ]),
  runnable('sidebar.sortBy.recent', 'Sort workspaces by Recent', ['sort', 'workspace', 'options']),
  runnable('sidebar.sortBy.repo', 'Sort workspaces by Project', ['sort', 'workspace', 'options']),
  runnable('sidebar.sortBy.manual', 'Sort workspaces by Manual', ['sort', 'workspace', 'options']),
  runnable('app.checkForUpdates', 'Check for updates', ['update', 'upgrade', 'version'])
]
