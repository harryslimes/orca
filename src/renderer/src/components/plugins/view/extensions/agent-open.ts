import type { PluginJsonValue } from '../../../../../../shared/plugins/workers/plugin-host-api-storage-schemas'
import {
  isOrcaSessionId,
  parseOrcaSessionAddress
} from '../../../../../../shared/agent-session/identity/orca-session-address'
import { chatPaneKeySessionId } from '../../../../../../shared/agent-session/view/structured-agent-session-projection'
import { pluginWorkspaceId } from '../../../../../../shared/plugins/workers/plugin-host-api-workspace-methods'
import { parsePaneKey } from '../../../../../../shared/workspace-layout/stable-pane-id'
import { activateAndRevealWorktreeWithOutcome } from '@/lib/workspace/activation/worktree-activation'
import { useAppStore } from '@/store'
import { ownWorkspaceValues } from '@/lib/workspace/ownership/own-workspace-entries'
import type { Tab } from '../../../../../../shared/workspace-layout/tab-groups/tab-types'
import { PluginViewExtensionError, type PluginViewExtensionHandlers } from './types'

type Target = { orcaSessionId?: string; sessionId?: string }

function readTarget(params: PluginJsonValue): Target {
  if (typeof params !== 'object' || params === null || Array.isArray(params)) {
    return {}
  }
  const orca = 'orcaSessionId' in params ? params.orcaSessionId : undefined
  const sessionId = 'sessionId' in params ? params.sessionId : undefined
  return {
    orcaSessionId: typeof orca === 'string' ? orca : undefined,
    sessionId: typeof sessionId === 'string' ? sessionId : undefined
  }
}

/** The tab a status row's pane sits in: a chat's conversation tab, else the terminal's tab. */
function tabForPane(paneKey: string, entityTabs: Tab[]): Tab | undefined {
  const sessionId = chatPaneKeySessionId(paneKey)
  if (sessionId !== null) {
    return entityTabs.find(
      (tab) => tab.contentType === 'agent-session' && tab.entityId === sessionId
    )
  }
  const tabId = parsePaneKey(paneKey)?.tabId
  return tabId ? entityTabs.find((tab) => tab.id === tabId) : undefined
}

function findAgentTab(target: Target): Tab | undefined {
  const state = useAppStore.getState()
  const orcaId = parseOrcaSessionAddress(target.orcaSessionId) ?? target.orcaSessionId
  const tabs = ownWorkspaceValues(state.unifiedTabsByWorktree).flat()
  for (const [paneKey, entry] of state.agentStatusByPaneKey) {
    const matches =
      (orcaId !== undefined && entry.orcaSessionId === orcaId) ||
      (target.sessionId !== undefined && entry.providerSession?.id === target.sessionId)
    if (!matches) {
      continue
    }
    const tab = tabForPane(paneKey, tabs)
    if (tab) {
      return tab
    }
  }
  if (orcaId !== undefined && isOrcaSessionId(orcaId)) {
    return tabs.find((tab) => tab.contentType === 'agent-session' && tab.entityId === orcaId)
  }
  return undefined
}

export const handlers: PluginViewExtensionHandlers = {
  'agent.open': (params) => {
    const tab = findAgentTab(readTarget(params))
    if (!tab) {
      throw new PluginViewExtensionError('not_found', 'no open tab shows this agent')
    }
    const state = useAppStore.getState()
    const worktree = state.getKnownWorktreeById(tab.worktreeId, tab.executionHostId)
    if (!worktree) {
      throw new PluginViewExtensionError('not_found', 'no open tab shows this agent')
    }
    const outcome = activateAndRevealWorktreeWithOutcome(tab.worktreeId, {
      navigationIntent: 'user-open',
      showWorkspaceList: true,
      revealInSidebar: false,
      ...(tab.executionHostId ? { executionHostId: tab.executionHostId } : {})
    })
    if ('refused' in outcome) {
      throw new PluginViewExtensionError(
        'action_unavailable',
        'Orca cannot open that workspace now'
      )
    }
    useAppStore.getState().activateTab(tab.id, { worktreeId: tab.worktreeId })
    return {
      opened: true,
      workspaceId: pluginWorkspaceId({ id: worktree.id, identityKey: worktree.identity?.key }),
      tabId: tab.id,
      kind: tab.contentType === 'agent-session' ? 'chat' : 'terminal'
    }
  }
}
