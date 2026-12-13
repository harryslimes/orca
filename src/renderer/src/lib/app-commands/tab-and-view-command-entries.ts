import type { KeybindingActionId } from '../../../../shared/keybindings/types'
import { dispatchWorkspaceTabCommand } from '@/lib/workspace/tabs/workspace-tab-commands'
import { reopenClosedWorkspaceTab } from '../../components/terminal/tab-lifecycle/reopen-closed-workspace-tab'
import { toggleAgentDashboardFromShortcut } from '../../hooks/app-commands/agent-dashboard-command'
import { openQuickOpenFromShortcut } from '../../hooks/app-commands/workspace-shortcut-ipc-bridge'
import { toggleWorktreePaletteFromShortcut } from '../../hooks/app-commands/settings-sidebar-ipc-bridge'
import { TOGGLE_FLOATING_TERMINAL_EVENT } from '../../components/floating-terminal/workspace/floating-workspace-open-intent'
import { getEditorCmdSaveFileId } from '../../components/editor/save/commands/editor-cmd-save-target'
import { canToggleChangesModeForFile } from '../../components/editor/view-mode/editor-panel-file-mode'
import { runAfterEditorFramesFlush } from '../../components/editor/save/flush/editor-pending-flush'
import { useAppStore } from '../../store/index'
import type { AppShortcutState } from './app-command-handlers'
import { isFloatingWorkspacePanelFocused } from '@/components/floating-terminal/workspace/floating-workspace-terminal-actions'
import { togglePaneMaximize } from '../workspace/layout/pane-maximize'
import { createRailViewCommandEntries } from './rail-view-command-entries'
import { createSidebarPanelCommandEntries } from './sidebar-panel-command-entries'
import { createWorkspaceAndAppCommandEntries } from './workspace-and-app-command-entries'
import { createSidebarOptionCommandEntries } from './sidebar-option-command-entries'

type Claim = (actionId: KeybindingActionId, run: () => void) => boolean

const TAB_COMMANDS = [
  ['tab.nextAllTypes', { type: 'switch', direction: 1, scope: 'all-types' }],
  ['tab.previousAllTypes', { type: 'switch', direction: -1, scope: 'all-types' }],
  ['tab.nextSameType', { type: 'switch', direction: 1, scope: 'same-type' }],
  ['tab.previousSameType', { type: 'switch', direction: -1, scope: 'same-type' }],
  ['tab.nextTerminal', { type: 'switch', direction: 1, scope: 'terminal' }],
  ['tab.previousTerminal', { type: 'switch', direction: -1, scope: 'terminal' }],
  ['tab.previousRecent', { type: 'previous-recent' }],
  ['tab.moveLeft', { type: 'move', direction: -1 }],
  ['tab.moveRight', { type: 'move', direction: 1 }],
  ['tab.close', { type: 'close' }]
] as const satisfies readonly [
  KeybindingActionId,
  Parameters<typeof dispatchWorkspaceTabCommand>[0]
][]

/** Runnable actions with no keyboard-only owner: each one calls the path its shortcut already runs. */
export function createTabAndViewCommandEntries(
  state: Pick<
    AppShortcutState,
    | 'activeView'
    | 'activeWorktreeId'
    | 'creationLayoutActive'
    | 'floatingTerminalOpen'
    | 'setFloatingTerminalOpen'
    | 'workspaceChromeActive'
  >,
  claim: Claim
): [KeybindingActionId, () => boolean][] {
  const { activeWorktreeId, floatingTerminalOpen, workspaceChromeActive } = state
  return [
    ...TAB_COMMANDS.map(([actionId, command]): [KeybindingActionId, () => boolean] => [
      actionId,
      () => claim(actionId, () => dispatchWorkspaceTabCommand(command))
    ]),
    [
      'tab.reopenClosed',
      () => claim('tab.reopenClosed', () => reopenClosedWorkspaceTab(activeWorktreeId))
    ],
    ['app.settings', () => claim('app.settings', () => useAppStore.getState().openSettingsPage())],
    [
      'dashboard.toggle',
      () =>
        claim('dashboard.toggle', () =>
          toggleAgentDashboardFromShortcut(useAppStore.getState(), () => {
            void window.api.dashboard.openPopout()
          })
        )
    ],
    [
      'worktree.quickOpen',
      () => claim('worktree.quickOpen', () => openQuickOpenFromShortcut(useAppStore.getState()))
    ],
    [
      'worktree.palette',
      () =>
        claim('worktree.palette', () => toggleWorktreePaletteFromShortcut(useAppStore.getState()))
    ],
    [
      'floatingTerminal.toggle',
      () =>
        claim('floatingTerminal.toggle', () =>
          window.dispatchEvent(new Event(TOGGLE_FLOATING_TERMINAL_EVENT))
        )
    ],
    [
      'floatingWorkspace.minimize',
      () =>
        floatingTerminalOpen
          ? claim('floatingWorkspace.minimize', () => state.setFloatingTerminalOpen(false))
          : false
    ],
    [
      'editor.toggleChangesView',
      () => {
        const appState = useAppStore.getState()
        const fileId = getEditorCmdSaveFileId(appState, isFloatingWorkspacePanelFocused())
        const file = appState.openFiles.find((candidate) => candidate.id === fileId)
        if (!file || !canToggleChangesModeForFile(file)) {
          return false
        }
        return claim('editor.toggleChangesView', () => {
          const nextMode = appState.editorViewMode[file.id] === 'changes' ? 'edit' : 'changes'
          runAfterEditorFramesFlush(appState, [file.id], () =>
            appState.setEditorViewMode(file.id, nextMode)
          )
        })
      }
    ],
    [
      'pane.toggleMaximize',
      () => {
        const tabs = useAppStore.getState()
        const layout = activeWorktreeId ? tabs.layoutByWorktree[activeWorktreeId] : undefined
        if (!workspaceChromeActive || !activeWorktreeId || !layout) {
          return false
        }
        return claim('pane.toggleMaximize', () =>
          togglePaneMaximize(
            activeWorktreeId,
            tabs.activeGroupIdByWorktree[activeWorktreeId],
            layout
          )
        )
      }
    ],
    ...createRailViewCommandEntries(claim),
    ...createSidebarPanelCommandEntries(state, claim),
    ...createWorkspaceAndAppCommandEntries(claim),
    ...createSidebarOptionCommandEntries(claim)
  ]
}
