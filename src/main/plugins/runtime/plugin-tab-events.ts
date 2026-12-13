import type { PluginEventName } from '../../../shared/plugins/contributions/plugin-event-contribution'
import { PLUGIN_HOST_ID_MAX_LENGTH } from '../../../shared/plugins/workers/plugin-host-api-workspace-methods'
import type { Store } from '../../persistence/loading-store/store'
import type { PluginRuntimeDelegate } from '../workers/host-api/plugin-host-service-bindings'
import { projectPluginWorkspaceContext } from '../workers/host-api/plugin-workspace-projection'

type TabStore = Pick<
  Store,
  'getWorkspaceSession' | 'getWorkspaceSessionHostIds' | 'onWorkspaceSessionWritten'
>

const TAB_CHANGE_DEBOUNCE_MS = 50

/** The focused group's active tab, as the session keeps it: a tab click moves the group's `activeTabId`. */
function activeTabIdOf(store: TabStore, worktreeId: string): string | null {
  for (const hostId of store.getWorkspaceSessionHostIds()) {
    const session = store.getWorkspaceSession(hostId)
    const groupId = session.activeGroupIdByWorktree?.[worktreeId]
    const group = (session.tabGroups?.[worktreeId] ?? []).find(
      (candidate) => candidate.id === groupId
    )
    if (group) {
      return group.activeTabId ?? null
    }
  }
  return null
}

/** `tab.changed`: after a workspace session write settles, emit when the focused workspace's active tab differs from the last one sent. */
export function watchPluginTabChange(input: {
  delegate: PluginRuntimeDelegate
  events: {
    emitEvent(event: PluginEventName, payload: unknown): void
    wantsEvent(event: PluginEventName): boolean
  }
  store: TabStore
  delayMs?: number
}): () => void {
  let timer: ReturnType<typeof setTimeout> | null = null
  let last: string | null = null
  const check = async (): Promise<void> => {
    timer = null
    if (!input.events.wantsEvent('tab.changed')) {
      last = null
      return
    }
    const context = await input.delegate.resolveActiveWorktreeContext().catch(() => null)
    const workspaceId = projectPluginWorkspaceContext(context, [])?.workspaceId
    if (!context || !workspaceId || workspaceId.length > PLUGIN_HOST_ID_MAX_LENGTH) {
      last = null
      return
    }
    const payload = { workspaceId, activeTabId: activeTabIdOf(input.store, context.worktreeId) }
    const signature = JSON.stringify(payload)
    if (signature !== last) {
      last = signature
      input.events.emitEvent('tab.changed', payload)
    }
  }
  const stop = input.store.onWorkspaceSessionWritten(() => {
    timer ??= setTimeout(() => void check(), input.delayMs ?? TAB_CHANGE_DEBOUNCE_MS)
  })
  return () => {
    stop()
    if (timer) {
      clearTimeout(timer)
    }
  }
}
