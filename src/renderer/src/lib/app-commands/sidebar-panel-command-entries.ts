import type { KeybindingActionId } from '../../../../shared/keybindings/types'
import type { StaticRightSidebarTab } from '../../../../shared/ui-chrome/ui-chrome-types'
import { canRevealRightSidebar } from '@/components/right-sidebar/visibility/right-sidebar-visibility'
import { getDefaultRightSidebarActivityItems } from '@/components/right-sidebar/activity-bar/right-sidebar-default-activity-items'
import { getVisibleRightSidebarActivityItems } from '@/components/right-sidebar/activity-bar/right-sidebar-activity-visibility'
import { isBotPage } from '@/components/bots/bot-workspace'
import { translate } from '@/i18n/i18n'
import { appStoreActions } from '@/store/actions'
import { useAppStore } from '../../store/index'
import { parseWorkspaceKey } from '../../../../shared/workspace/identity/workspace-scope'
import { physicalWorkspaceOf } from '../../../../shared/workspace/identity/person-workspace-key'

type Claim = (actionId: KeybindingActionId, run: () => void) => boolean

const PANEL_COMMANDS = [
  ['sidebar.panel.vault', 'vault'],
  ['sidebar.panel.workspaces', 'workspaces'],
  ['sidebar.panel.prChecks', 'pr-checks'],
  ['sidebar.panel.botActivity', 'bot-activity'],
  ['sidebar.panel.botAutomations', 'bot-automations'],
  ['sidebar.panel.botConnectors', 'bot-connectors'],
  ['sidebar.panel.botChats', 'bot-chats'],
  ['sidebar.panel.botPeople', 'bot-people']
] as const satisfies readonly [KeybindingActionId, StaticRightSidebarTab][]

/** The tabs the panel shows for the active workspace, judged by the same visibility rules as the activity bar. */
function visibleRightSidebarTabIds(): Set<string> {
  const state = useAppStore.getState()
  const physicalId = state.activeWorktreeId ? physicalWorkspaceOf(state.activeWorktreeId) : null
  const isFolderWorkspace = parseWorkspaceKey(physicalId ?? '')?.type === 'folder'
  const isBot = physicalId !== null && isBotPage(physicalId)
  const items = getVisibleRightSidebarActivityItems(
    getDefaultRightSidebarActivityItems({
      t: translate,
      explorerShortcut: '',
      sourceControlShortcut: '',
      checksShortcut: '',
      portsShortcut: ''
    }),
    {
      isFolder: isFolderWorkspace,
      isFolderWorkspace,
      hasRemoteHost: false,
      isBot,
      hasChatWorkers: false
    }
  )
  return new Set(items.map((item) => item.id))
}

/** Right-sidebar panels as runnable actions: each opens its tab the way the activity bar does, when the panel is on screen. */
export function createSidebarPanelCommandEntries(
  layout: Parameters<typeof canRevealRightSidebar>[0],
  claim: Claim
): [KeybindingActionId, () => boolean][] {
  return PANEL_COMMANDS.map(([actionId, tab]): [KeybindingActionId, () => boolean] => [
    actionId,
    () => {
      if (!canRevealRightSidebar(layout) || !visibleRightSidebarTabIds().has(tab)) {
        return false
      }
      return claim(actionId, () => {
        appStoreActions.setRightSidebarTab(tab)
        appStoreActions.setRightSidebarOpen(true)
      })
    }
  ])
}
