import type { KeybindingDefinition } from './types'
import { platformBindings } from './definitions-support'

/** The app rail's views, runnable from plugins (commands.run, host API 1.11); no default keys. */
export const KEYBINDING_DEFINITION_VIEW_RAIL: readonly KeybindingDefinition[] = [
  {
    id: 'view.workspaces',
    title: 'Open Workspaces',
    group: 'Global',
    scope: 'global',
    searchKeywords: ['shortcut', 'workspaces', 'workspace list', 'projects', 'sidebar'],
    defaultBindings: platformBindings([])
  },
  {
    id: 'view.activity',
    title: 'Open Activity',
    group: 'Global',
    scope: 'global',
    searchKeywords: ['shortcut', 'activity', 'inbox', 'agents'],
    defaultBindings: platformBindings([])
  },
  {
    id: 'view.automations',
    title: 'Open Automations',
    group: 'Global',
    scope: 'global',
    searchKeywords: ['shortcut', 'automations', 'scheduled'],
    defaultBindings: platformBindings([])
  },
  {
    id: 'view.artifacts',
    title: 'Open Artifacts',
    group: 'Global',
    scope: 'global',
    searchKeywords: ['shortcut', 'artifacts'],
    defaultBindings: platformBindings([])
  },
  {
    id: 'view.skills',
    title: 'Open Skills',
    group: 'Global',
    scope: 'global',
    searchKeywords: ['shortcut', 'skills'],
    defaultBindings: platformBindings([])
  },
  {
    id: 'view.mobile',
    title: 'Open Mobile',
    group: 'Global',
    scope: 'global',
    searchKeywords: ['shortcut', 'mobile', 'phone'],
    defaultBindings: platformBindings([])
  },
  {
    id: 'view.space',
    title: 'Open Space',
    group: 'Global',
    scope: 'global',
    searchKeywords: ['shortcut', 'space', 'disk', 'storage'],
    defaultBindings: platformBindings([])
  }
]
