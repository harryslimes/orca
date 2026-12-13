import { useAppStore } from '@/store'
import { readPersistedFloatingTerminalPanelViewState } from '@/components/floating-terminal/state/floating-terminal-panel-view-state'
import type { PluginViewExtensionHandlers } from './types'

export const handlers: PluginViewExtensionHandlers = {
  'ui.readState': () => {
    const state = useAppStore.getState()
    return {
      view: state.activeView,
      leftSidebarOpen: state.sidebarOpen,
      rightSidebarOpen: state.rightSidebarOpen,
      rightSidebarTab: state.rightSidebarTab,
      floatingWorkspaceMaximized: state.floatingWorkspaceEnabledForWindow
        ? readPersistedFloatingTerminalPanelViewState()?.maximized === true
        : null,
      settingsPage:
        state.activeView === 'settings' ? (state.settingsNavigationTarget?.pane ?? null) : null
    }
  }
}
