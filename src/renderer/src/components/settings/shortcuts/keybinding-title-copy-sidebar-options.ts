import { translate } from '@/i18n/i18n'
import type { KeybindingActionId } from '../../../../../shared/keybindings/types'

export const SIDEBAR_OPTION_TITLE_COPY = {
  'sidebar.serverGroups.collapseAll': () =>
    translate('keybindings.title.sidebar.serverGroups.collapseAll', 'Collapse all server groups'),
  'sidebar.serverGroups.expandAll': () =>
    translate('keybindings.title.sidebar.serverGroups.expandAll', 'Expand all server groups'),
  'sidebar.chats.expand': () =>
    translate('keybindings.title.sidebar.chats.expand', 'Expand chats in sidebar'),
  'sidebar.chats.collapse': () =>
    translate('keybindings.title.sidebar.chats.collapse', 'Collapse chats in sidebar'),
  'sidebar.groupBy.none': () =>
    translate('keybindings.title.sidebar.groupBy.none', 'Group workspaces by None'),
  'sidebar.groupBy.workspace-status': () =>
    translate('keybindings.title.sidebar.groupBy.workspace-status', 'Group workspaces by Status'),
  'sidebar.groupBy.pr-status': () =>
    translate('keybindings.title.sidebar.groupBy.pr-status', 'Group workspaces by PR'),
  'sidebar.groupBy.repo': () =>
    translate('keybindings.title.sidebar.groupBy.repo', 'Group workspaces by Project'),
  'sidebar.sortBy.name': () =>
    translate('keybindings.title.sidebar.sortBy.name', 'Sort workspaces by Name'),
  'sidebar.sortBy.smart': () =>
    translate('keybindings.title.sidebar.sortBy.smart', 'Sort workspaces by Agent Activity'),
  'sidebar.sortBy.recent': () =>
    translate('keybindings.title.sidebar.sortBy.recent', 'Sort workspaces by Recent'),
  'sidebar.sortBy.repo': () =>
    translate('keybindings.title.sidebar.sortBy.repo', 'Sort workspaces by Project'),
  'sidebar.sortBy.manual': () =>
    translate('keybindings.title.sidebar.sortBy.manual', 'Sort workspaces by Manual')
} satisfies Partial<Record<KeybindingActionId, () => string>>
