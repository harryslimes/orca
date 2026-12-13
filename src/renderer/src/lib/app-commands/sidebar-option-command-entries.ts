import type { KeybindingActionId } from '../../../../shared/keybindings/types'
import { appStoreActions } from '@/store/actions'
import { SERVER_GROUPS_COLLAPSE_REQUEST_EVENT } from '../../components/sidebar/worktree-list/listing/use-server-groups-collapse-request'
import { BOT_CHATS_FOLD_REQUEST_EVENT } from '../../components/bots/use-bot-sidebar-chats-fold-request'

type Claim = (actionId: KeybindingActionId, run: () => void) => boolean

function requestServerGroupsCollapsed(collapsed: boolean): void {
  window.dispatchEvent(
    new CustomEvent(SERVER_GROUPS_COLLAPSE_REQUEST_EVENT, { detail: { collapsed } })
  )
}

function requestChatsOpen(open: boolean): void {
  window.dispatchEvent(new CustomEvent(BOT_CHATS_FOLD_REQUEST_EVENT, { detail: { open } }))
}

/** The workspace options menu's group-by and sort-by choices, and the server and chat folds, each through its existing handler. */
export function createSidebarOptionCommandEntries(
  claim: Claim
): [KeybindingActionId, () => boolean][] {
  return [
    [
      'sidebar.serverGroups.collapseAll',
      () => claim('sidebar.serverGroups.collapseAll', () => requestServerGroupsCollapsed(true))
    ],
    [
      'sidebar.serverGroups.expandAll',
      () => claim('sidebar.serverGroups.expandAll', () => requestServerGroupsCollapsed(false))
    ],
    ['sidebar.chats.expand', () => claim('sidebar.chats.expand', () => requestChatsOpen(true))],
    [
      'sidebar.chats.collapse',
      () => claim('sidebar.chats.collapse', () => requestChatsOpen(false))
    ],
    [
      'sidebar.groupBy.none',
      () => claim('sidebar.groupBy.none', () => appStoreActions.setGroupBy('none'))
    ],
    [
      'sidebar.groupBy.workspace-status',
      () =>
        claim('sidebar.groupBy.workspace-status', () =>
          appStoreActions.setGroupBy('workspace-status')
        )
    ],
    [
      'sidebar.groupBy.pr-status',
      () => claim('sidebar.groupBy.pr-status', () => appStoreActions.setGroupBy('pr-status'))
    ],
    [
      'sidebar.groupBy.repo',
      () => claim('sidebar.groupBy.repo', () => appStoreActions.setGroupBy('repo'))
    ],
    [
      'sidebar.sortBy.name',
      () => claim('sidebar.sortBy.name', () => appStoreActions.setSortBy('name'))
    ],
    [
      'sidebar.sortBy.smart',
      () => claim('sidebar.sortBy.smart', () => appStoreActions.setSortBy('smart'))
    ],
    [
      'sidebar.sortBy.recent',
      () => claim('sidebar.sortBy.recent', () => appStoreActions.setSortBy('recent'))
    ],
    [
      'sidebar.sortBy.repo',
      () => claim('sidebar.sortBy.repo', () => appStoreActions.setSortBy('repo'))
    ],
    [
      'sidebar.sortBy.manual',
      () => claim('sidebar.sortBy.manual', () => appStoreActions.setSortBy('manual'))
    ]
  ]
}
