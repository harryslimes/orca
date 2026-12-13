import type { AppState } from '../../types'
import {
  isLiveEntry,
  isViewEntry,
  type WorktreeNavHistoryViewEntry
} from './workspace-navigation-history-entries'

type ActivateFn = (worktreeId: string) => unknown
type ViewActivateFn = (entry: WorktreeNavHistoryViewEntry) => void

// Why: injected via setWorktreeNavActivator to avoid an import cycle (activation imports the store).
let activator: ActivateFn | null = null
let viewActivator: ViewActivateFn | null = null

export function setWorktreeNavActivator(fn: ActivateFn | null): void {
  activator = fn
}

// Why: injected to avoid an import cycle — the UI slice already depends on this module.
export function setWorktreeNavViewActivator(fn: ViewActivateFn | null): void {
  viewActivator = fn
}

export type WorktreeHistoryDirection = 'back' | 'forward'

/** The index `steps` live entries away, or the farthest live one short of it; null when there is none. */
export function findLiveWorktreeHistoryIndex(
  state: Pick<
    AppState,
    'worktreeNavHistory' | 'worktreeNavHistoryIndex' | 'folderWorkspaces' | 'worktreesByRepo'
  >,
  direction: WorktreeHistoryDirection,
  steps = 1
): { index: number; moved: number } | null {
  const delta = direction === 'back' ? -1 : 1
  let index = -1
  let moved = 0
  for (
    let i = state.worktreeNavHistoryIndex + delta;
    i >= 0 && i < state.worktreeNavHistory.length && moved < steps;
    i += delta
  ) {
    if (isLiveEntry(state.worktreeNavHistory[i], state)) {
      index = i
      moved += 1
    }
  }
  return moved > 0 ? { index, moved } : null
}

/** Moves the history `steps` live entries in `direction` with one activation; returns the steps taken. */
export function navigateWorktreeHistory(
  get: () => AppState,
  set: (partial: Partial<AppState>) => void,
  direction: WorktreeHistoryDirection,
  steps = 1
): number {
  const target = findLiveWorktreeHistoryIndex(get(), direction, steps)
  if (target === null) {
    return 0
  }
  const targetEntry = get().worktreeNavHistory[target.index]
  const label = `go${direction === 'back' ? 'Back' : 'Forward'}Worktree`

  // Why: capture-and-restore (not force false) so re-entrant navigation doesn't clobber the flag.
  const prevNavigating = get().isNavigatingHistory
  set({ isNavigatingHistory: true })
  try {
    if (isViewEntry(targetEntry)) {
      if (!viewActivator) {
        // Why: warn (not a silent no-op) so a page-entry chord isn't a broken-looking no-op.
        console.warn(`${label}: view activator not registered`)
        return 0
      }
      // Why: use setActiveView (not open*Page) so replay doesn't mutate previousViewBefore* or fire page-open side effects.
      viewActivator(targetEntry)
      set({ worktreeNavHistoryIndex: target.index })
      return target.moved
    }
    if (!activator) {
      // Why: warn (not a silent no-op) so a missing activator is diagnosable.
      console.warn(`${label} called before worktree activator was registered`)
      return 0
    }
    // Why: `false` is the activator's only failure signal — advance the index only on success.
    if (activator(targetEntry) === false) {
      return 0
    }
    set({ worktreeNavHistoryIndex: target.index })
    return target.moved
  } finally {
    set({ isNavigatingHistory: prevNavigating })
  }
}
