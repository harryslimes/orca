import type { KeybindingActionId } from '../../../../shared/keybindings/types'
import { activateRailDestination } from '../../components/app-rail/app-rail-destinations'
import { applyTerminalZoomDirection } from '../../hooks/ipc-events/native-app/terminal-zoom-direction'
import { PROJECTS_COLLAPSE_REQUEST_EVENT } from '../../components/sidebar/worktree-list/controls/use-projects-collapse-shortcut'
import { appStoreActions } from '@/store/actions'

type Claim = (actionId: KeybindingActionId, run: () => void) => boolean

function requestProjectsCollapsed(collapsed: boolean): void {
  window.dispatchEvent(new CustomEvent(PROJECTS_COLLAPSE_REQUEST_EVENT, { detail: { collapsed } }))
}

/** Automations' Runs tab, the cleanup review, project collapse, zoom, reload and updates, each through its existing handler. */
export function createWorkspaceAndAppCommandEntries(
  claim: Claim
): [KeybindingActionId, () => boolean][] {
  return [
    [
      'view.automationsRuns',
      () =>
        claim('view.automationsRuns', () => {
          activateRailDestination('automations')
          appStoreActions.setAutomationsPageLocationRequest({ page: 'runs' })
        })
    ],
    [
      'workspaceCleanup.review',
      () => claim('workspaceCleanup.review', () => appStoreActions.openModal('workspace-cleanup'))
    ],
    [
      'sidebar.projects.collapseAll',
      () => claim('sidebar.projects.collapseAll', () => requestProjectsCollapsed(true))
    ],
    [
      'sidebar.projects.expandAll',
      () => claim('sidebar.projects.expandAll', () => requestProjectsCollapsed(false))
    ],
    ['zoom.in', () => claim('zoom.in', () => applyTerminalZoomDirection('in'))],
    ['zoom.out', () => claim('zoom.out', () => applyTerminalZoomDirection('out'))],
    ['zoom.reset', () => claim('zoom.reset', () => applyTerminalZoomDirection('reset'))],
    ['app.forceReload', () => claim('app.forceReload', () => window.api.ui.requestForceReload())],
    [
      'app.checkForUpdates',
      () =>
        claim('app.checkForUpdates', () => {
          void window.api.updater.check()
        })
    ]
  ]
}
