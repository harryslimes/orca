import { useAppStore } from '@/store'
import type { AppState } from '@/store/types'
import { readPluginNavigationHistory } from './extensions/navigation-history-snapshot'

const PUBLISH_DEBOUNCE_MS = 50

const changed = (state: AppState, prev: AppState): boolean =>
  state.worktreeNavHistory !== prev.worktreeNavHistory ||
  state.worktreeNavHistoryIndex !== prev.worktreeNavHistoryIndex ||
  (state.activeView === 'settings') !== (prev.activeView === 'settings')

/** Sends main the window's back/forward history whenever it changes, for `navigation.changed`. */
export function publishPluginNavigationHistory(publish: (history: unknown) => void): () => void {
  let timer: ReturnType<typeof setTimeout> | null = null
  let last: string | null = null
  const flush = (): void => {
    timer = null
    const history = readPluginNavigationHistory(useAppStore.getState())
    const signature = JSON.stringify(history)
    if (signature !== last) {
      last = signature
      publish(history)
    }
  }
  const stop = useAppStore.subscribe((state, prev) => {
    if (changed(state, prev)) {
      timer ??= setTimeout(flush, PUBLISH_DEBOUNCE_MS)
    }
  })
  return () => {
    stop()
    if (timer) {
      clearTimeout(timer)
    }
  }
}
