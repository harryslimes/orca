import type { KeybindingActionId } from '../../../../shared/keybindings/types'
import { useAppStore } from '../../store/index'
import {
  activateRailDestination,
  type AppRailDestinationId
} from '../../components/app-rail/app-rail-destinations'
import {
  isListRailItemActive,
  navigateFromRail,
  returnToTerminalView
} from '../../components/app-rail/app-rail-navigation'
import { selectActivityInboxEnabled } from '@/lib/activity-center-enabled'

type Claim = (actionId: KeybindingActionId, run: () => void) => boolean

/** The app rail's pages as runnable actions: each opens what its rail button opens. */
const RAIL_PAGE_COMMANDS = [
  ['view.automations', 'automations'],
  ['view.artifacts', 'artifacts'],
  ['view.skills', 'skills'],
  ['view.mobile', 'mobile']
] as const satisfies readonly [KeybindingActionId, AppRailDestinationId][]

/**
 * Shows the workspace list (or, for Activity with the Activity Center on, the inbox) in front. Unlike a rail click
 * on the item already in front, it never collapses the list: an "open" that closed what it named would surprise.
 */
function showListBody(body: 'workspaces' | 'agents'): void {
  navigateFromRail(() => {
    const item = body === 'agents' ? 'activity' : 'workspaces'
    if (!isListRailItemActive(useAppStore.getState(), item)) {
      returnToTerminalView(useAppStore)
      useAppStore.getState().setSidebarBody(body)
    }
    if (!useAppStore.getState().sidebarOpen) {
      useAppStore.getState().setSidebarOpen(true)
    }
  })
}

/** Activity: the rail's inbox item with the Activity Center on, else the Activity page. */
function openActivity(): void {
  if (selectActivityInboxEnabled(useAppStore.getState())) {
    showListBody('agents')
    return
  }
  navigateFromRail(() => {
    const state = useAppStore.getState()
    if (state.activeView === 'settings') {
      state.closeSettingsPage()
    }
    if (useAppStore.getState().activeView !== 'activity') {
      useAppStore.getState().openActivityPage()
    }
  })
}

/** Runnable actions for the app rail's views: Workspaces, Activity and each rail page. */
export function createRailViewCommandEntries(claim: Claim): [KeybindingActionId, () => boolean][] {
  return [
    ['view.workspaces', () => claim('view.workspaces', () => showListBody('workspaces'))],
    ['view.activity', () => claim('view.activity', openActivity)],
    ...RAIL_PAGE_COMMANDS.map(([actionId, destination]): [KeybindingActionId, () => boolean] => [
      actionId,
      () => claim(actionId, () => activateRailDestination(destination))
    ]),
    [
      'view.space',
      () =>
        claim('view.space', () =>
          navigateFromRail(() => {
            const state = useAppStore.getState()
            if (state.activeView === 'settings') {
              state.closeSettingsPage()
            }
            useAppStore.getState().openSpacePage()
          })
        )
    ]
  ]
}
