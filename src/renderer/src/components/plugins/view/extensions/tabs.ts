import type { PluginJsonValue } from '../../../../../../shared/plugins/workers/plugin-host-api-storage-schemas'
import { toVisibleTabType } from '../../../../../../shared/workspace-layout/tab-groups/tab-types'
import type { Tab, TabGroup } from '../../../../../../shared/workspace-layout/tab-groups/tab-types'
import { parseWorkspaceKey } from '../../../../../../shared/workspace/identity/workspace-scope'
import { pluginWorkspaceId } from '../../../../../../shared/plugins/workers/plugin-host-api-workspace-methods'
import { parsePluginRuntimeWorkspaceId } from '../../../../../../shared/plugins/workers/plugin-runtime-workspace-id'
import { findIndexedWorktreeOwnerForHost } from '@/lib/workspace/ownership/worktree-runtime-owner-index'
import {
  PLUGIN_TAB_LABEL_MAX_LENGTH,
  PLUGIN_TAB_LIST_LIMIT
} from '../../../../../../shared/plugins/workers/plugin-host-api-tabs'
import { sliceAtCodeUnitLimit } from '../../../../../../shared/text/surrogate-safe-text-slice'
import { activateWorktreeFromSidebar } from '@/lib/workspace/activation/sidebar-worktree-activation'
import { useAppStore } from '@/store'
import { findTabAndWorktree } from '@/store/slices/tabs/tab-group-state'
import { selectActiveTabForWorktree } from '@/store/slices/tabs/active-tab-selection'
import { getIndexedWorktreeMap } from '@/store/slices/worktrees/listing/worktree-catalog-index'
import {
  selectFolderWorkspaces,
  selectWorktreesByRepo
} from '@/store/workspaces/catalog/workspace-record-fields'
import { PluginViewExtensionError, type PluginViewExtensionHandlers } from './types'
import type { AppState } from '@/store/types'

type Params = { workspaceId?: string; tabId?: string }

function readParams(params: PluginJsonValue): Params {
  const record = params && typeof params === 'object' && !Array.isArray(params) ? params : {}
  const workspaceId = typeof record.workspaceId === 'string' ? record.workspaceId : undefined
  const tabId = typeof record.tabId === 'string' ? record.tabId : undefined
  return { workspaceId, tabId }
}

/** The key the tab store uses for a `workspace.list` id, as `resolveWorkspace` maps it. */
function storeKeyFor(state: AppState, workspaceId: string): string | null {
  const scope = parseWorkspaceKey(workspaceId)
  if (scope?.type === 'folder') {
    return selectFolderWorkspaces(state)?.some((folder) => folder.id === scope.folderWorkspaceId)
      ? workspaceId
      : null
  }
  const worktrees = selectWorktreesByRepo(state)
  // Why: a paired server's workspace is one copy on that host, so its id names the owner there.
  const runtime = parsePluginRuntimeWorkspaceId(workspaceId)
  if (runtime) {
    return (
      findIndexedWorktreeOwnerForHost(worktrees, runtime.worktreeId, runtime.hostId)?.id ?? null
    )
  }
  const identity = workspaceId.startsWith('identity:') ? workspaceId.slice(9) : null
  const worktree = identity
    ? Object.values(worktrees)
        .flat()
        .find((entry) => entry.identity?.key === identity)
    : getIndexedWorktreeMap(worktrees).get(workspaceId)
  return worktree?.id ?? null
}

/** The `workspace.list` id of a tab store key, as `workspace.list` gives it. */
function listedIdFor(state: AppState, key: string): string {
  const scope = parseWorkspaceKey(key)
  if (scope?.type === 'folder') {
    return key
  }
  const worktree = getIndexedWorktreeMap(selectWorktreesByRepo(state)).get(key)
  return worktree
    ? pluginWorkspaceId({ id: worktree.id, identityKey: worktree.identity?.key })
    : key
}

function findInWorkspace(
  state: AppState,
  key: string | null,
  tabId: string
): { tab: Tab; worktreeId: string } | null {
  const tab = key ? (state.unifiedTabsByWorktree[key] ?? []).find((t) => t.id === tabId) : undefined
  return tab && key ? { tab, worktreeId: key } : null
}

function kindOf(tab: Tab): 'terminal' | 'chat' | 'editor' | 'browser' | 'other' {
  const visible = toVisibleTabType(tab.contentType)
  if (visible === 'agent-session') {
    return 'chat'
  }
  return visible === 'simulator' ? 'other' : visible
}

function listTabs(state: AppState, key: string) {
  const tabs = state.unifiedTabsByWorktree[key] ?? []
  const groups: TabGroup[] = state.groupsByWorktree[key] ?? []
  const rows = groups.flatMap((group) =>
    group.tabOrder.flatMap((tabId, index) => {
      const tab = tabs.find((candidate) => candidate.id === tabId && candidate.groupId === group.id)
      return tab ? [{ tab, group, index }] : []
    })
  )
  const active = selectActiveTabForWorktree(state, key)
  return {
    activeId: active?.id ?? null,
    listed: rows.slice(0, PLUGIN_TAB_LIST_LIMIT).map(({ tab, group, index }) => ({
      tabId: tab.id,
      kind: kindOf(tab),
      label: sliceAtCodeUnitLimit(tab.customLabel ?? tab.label, PLUGIN_TAB_LABEL_MAX_LENGTH),
      groupId: group.id,
      index,
      pinned: tab.isPinned === true,
      active: group.activeTabId === tab.id,
      agentSessionId: tab.contentType === 'agent-session' && tab.entityId ? tab.entityId : null
    })),
    truncated: rows.length > PLUGIN_TAB_LIST_LIMIT
  }
}

async function tabsList(params: PluginJsonValue): Promise<PluginJsonValue> {
  const state = useAppStore.getState()
  const input = readParams(params)
  const key = input.workspaceId ? storeKeyFor(state, input.workspaceId) : state.activeWorktreeId
  if (!key) {
    throw new PluginViewExtensionError('not_found', 'this window does not list that workspace')
  }
  const { activeId: activeTabId, listed, truncated } = listTabs(state, key)
  return {
    workspaceId: listedIdFor(state, key),
    activeTabId,
    tabs: listed,
    truncated
  }
}

async function tabsActivate(params: PluginJsonValue): Promise<PluginJsonValue> {
  const input = readParams(params)
  const state = useAppStore.getState()
  const tabId = input.tabId ?? ''
  const found = input.workspaceId
    ? findInWorkspace(state, storeKeyFor(state, input.workspaceId), tabId)
    : findTabAndWorktree(state.unifiedTabsByWorktree, tabId)
  if (!found) {
    throw new PluginViewExtensionError('not_found', 'no tab has this id')
  }
  if (state.activeWorktreeId !== found.worktreeId) {
    await activateWorktreeFromSidebar(found.worktreeId, found.tab.executionHostId)
  }
  useAppStore.getState().activateTab(tabId, { worktreeId: found.worktreeId })
  return { activated: true }
}

export const handlers: PluginViewExtensionHandlers = {
  'tabs.list': tabsList,
  'tabs.activate': tabsActivate
}
