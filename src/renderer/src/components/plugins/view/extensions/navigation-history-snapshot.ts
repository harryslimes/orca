import type { AppState } from '@/store/types'
import {
  isLiveEntry,
  isViewEntry,
  type WorktreeNavHistoryEntry,
  type WorktreeNavHistoryViewEntry
} from '@/store/slices/ui/workspace-navigation-history-entries'
import { findLiveWorktreeHistoryIndex } from '@/store/slices/ui/workspace-navigation-history-move'
import { findFirstIndexedWorktree } from '@/lib/workspace/ownership/worktree-runtime-owner-index'
import {
  selectFolderWorkspaces,
  selectWorktreesByRepo
} from '@/store/workspaces/catalog/workspace-record-fields'
import { parseWorkspaceKey } from '../../../../../../shared/workspace/identity/workspace-scope'
import { composeWorktreeHostIdentity } from '../../../../../../shared/worktree/host-qualified-identity'
import { pluginWorkspaceId } from '../../../../../../shared/plugins/workers/plugin-host-api-workspace-methods'
import type { ExecutionHostId } from '../../../../../../shared/execution-host/execution-host'

type HistoryState = Pick<
  AppState,
  | 'worktreeNavHistory'
  | 'worktreeNavHistoryIndex'
  | 'folderWorkspaces'
  | 'worktreesByRepo'
  | 'activeView'
>

/** One entry as `navigation.history` names it to plugins. */
export type PluginNavigationEntry =
  | { kind: 'workspace'; workspaceId: string | null; label: string; available: boolean }
  | {
      kind: 'page'
      page: 'tasks' | 'task' | 'automations' | 'artifacts' | 'skills'
      label: string
      available: boolean
    }

export type PluginNavigationHistory = {
  entries: PluginNavigationEntry[]
  index: number
  canGoBack: boolean
  canGoForward: boolean
}

// Why: page labels stay English, like command ids, so a plugin matching them doesn't depend on the UI language.
const PAGE_LABELS = {
  tasks: 'Tasks',
  automations: 'Automations',
  artifacts: 'Artifacts',
  skills: 'Skills'
} as const

const isRuntimeHost = (hostId: ExecutionHostId | null | undefined): hostId is ExecutionHostId =>
  hostId?.startsWith('runtime:') === true

function pageEntry(entry: WorktreeNavHistoryViewEntry): PluginNavigationEntry {
  if (typeof entry === 'string') {
    return { kind: 'page', page: entry, label: PAGE_LABELS[entry], available: true }
  }
  if (entry.kind === 'automations-page') {
    return { kind: 'page', page: 'automations', label: PAGE_LABELS.automations, available: true }
  }
  const label = 'workItem' in entry ? entry.workItem.title : entry.issue.title
  return { kind: 'page', page: 'task', label, available: true }
}

function workspaceEntry(entry: string, state: HistoryState): PluginNavigationEntry {
  const available = isLiveEntry(entry, state)
  const scope = parseWorkspaceKey(entry)
  if (scope?.type === 'folder') {
    const folder = selectFolderWorkspaces(state).find((row) => row.id === scope.folderWorkspaceId)
    return {
      kind: 'workspace',
      workspaceId: !folder
        ? null
        : isRuntimeHost(folder.executionHostId)
          ? composeWorktreeHostIdentity(folder.executionHostId, entry)
          : entry,
      label: folder?.name ?? '',
      available
    }
  }
  const worktree = findFirstIndexedWorktree(selectWorktreesByRepo(state), entry)
  return {
    kind: 'workspace',
    workspaceId: !worktree
      ? null
      : isRuntimeHost(worktree.hostId)
        ? composeWorktreeHostIdentity(worktree.hostId, worktree.id)
        : pluginWorkspaceId({ id: worktree.id, identityKey: worktree.identity?.key }),
    label: worktree?.displayName ?? '',
    available
  }
}

function toPluginEntry(entry: WorktreeNavHistoryEntry, state: HistoryState): PluginNavigationEntry {
  return isViewEntry(entry) ? pageEntry(entry) : workspaceEntry(entry, state)
}

/** The window's back/forward history as plugins see it; `canGoBack` counts closing Settings as a step. */
export function readPluginNavigationHistory(state: HistoryState): PluginNavigationHistory {
  return {
    entries: state.worktreeNavHistory.map((entry) => toPluginEntry(entry, state)),
    index: state.worktreeNavHistoryIndex,
    canGoBack:
      state.activeView === 'settings' || findLiveWorktreeHistoryIndex(state, 'back') !== null,
    canGoForward: findLiveWorktreeHistoryIndex(state, 'forward') !== null
  }
}
