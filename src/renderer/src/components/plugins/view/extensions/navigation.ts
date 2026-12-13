import { z } from 'zod'
import { useAppStore } from '@/store'
import type { AppState } from '@/store/types'
import {
  navigateWorktreeHistory,
  type WorktreeHistoryDirection
} from '@/store/slices/ui/workspace-navigation-history-move'
import { selectWorktreeCreationSurfaceShown } from '@/lib/workspace/creation/worktree-creation-surface'
import { readPluginNavigationHistory } from './navigation-history-snapshot'
import { PluginViewExtensionError, type PluginViewExtensionHandlers } from './types'

const stepParams = z.object({ steps: z.number().int().min(1).optional() })

function move(direction: WorktreeHistoryDirection, params: unknown) {
  const parsed = stepParams.safeParse(params ?? {})
  if (!parsed.success) {
    throw new PluginViewExtensionError('invalid_params', 'steps must be a positive whole number')
  }
  const state = useAppStore.getState()
  // Why: the same refusals as the titlebar arrows' shortcut, which act on the view behind these.
  if (selectWorktreeCreationSurfaceShown(state) || state.activeModal === 'bot-templates') {
    throw new PluginViewExtensionError(
      'action_unavailable',
      'Back and forward are unavailable while this dialog is open.'
    )
  }
  let steps = parsed.data.steps ?? 1
  let moved = 0
  // Why: Settings is no history entry; Back first returns to the view it covers, as its own Back does.
  if (direction === 'back' && state.activeView === 'settings') {
    state.closeSettingsPage()
    moved = 1
    steps -= 1
  }
  if (steps > 0) {
    moved += navigateWorktreeHistory(
      useAppStore.getState,
      (partial: Partial<AppState>) => useAppStore.setState(partial),
      direction,
      steps
    )
  }
  return { moved, history: readPluginNavigationHistory(useAppStore.getState()) }
}

export const handlers: PluginViewExtensionHandlers = {
  'navigation.back': (params) => move('back', params),
  'navigation.forward': (params) => move('forward', params),
  'navigation.history': () => readPluginNavigationHistory(useAppStore.getState())
}
