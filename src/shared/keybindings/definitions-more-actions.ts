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
  runnable('app.checkForUpdates', 'Check for updates', ['update', 'upgrade', 'version'])
]
