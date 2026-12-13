import { z } from 'zod'
import { useAppStore } from '@/store'
import { selectWorktreesByRepo } from '@/store/workspaces/catalog/workspace-record-fields'
import { findIndexedWorktreeOwnerForHost } from '@/lib/workspace/ownership/worktree-runtime-owner-index'
import { launchAgentInNewTabWithOutcome } from '@/lib/agent-session/launch/new-tab/launch-agent-in-new-tab'
import { createNonSecureContextUuid } from '../../../../../../shared/identifiers/non-secure-context-uuid'
import { isTuiAgent } from '../../../../../../shared/agent-launch/catalog/tui-agent-config'
import { parseExecutionHostId } from '../../../../../../shared/execution-host/execution-host'
import { PluginViewExtensionError, type PluginViewExtensionHandlers } from './types'

const agentLaunchParams = z.object({
  workspaceId: z.string().min(1),
  executionHostId: z.string().min(1),
  agent: z.string(),
  prompt: z.string().optional()
})

/** A chat in a paired server's workspace, started as the new-tab menu does but in the background. */
export const handlers: PluginViewExtensionHandlers = {
  'agent.launch': (params) => {
    const parsed = agentLaunchParams.safeParse(params)
    if (!parsed.success || !isTuiAgent(parsed.data.agent)) {
      throw new PluginViewExtensionError('invalid_params', 'agent.launch needs a known agent')
    }
    const { agent, prompt, workspaceId } = parsed.data
    const hostId = parseExecutionHostId(parsed.data.executionHostId)?.id
    if (!hostId) {
      throw new PluginViewExtensionError('invalid_params', 'agent.launch needs a known host')
    }
    const state = useAppStore.getState()
    const worktree = findIndexedWorktreeOwnerForHost(
      selectWorktreesByRepo(state),
      workspaceId,
      hostId
    )
    if (!worktree) {
      throw new PluginViewExtensionError('not_found', 'this window does not list that workspace')
    }
    const outcome = launchAgentInNewTabWithOutcome({
      requestId: createNonSecureContextUuid(),
      agent,
      worktreeId: worktree.id,
      groupId: useAppStore.getState().activeGroupIdByWorktree[worktree.id],
      requestedSurface: 'chat',
      selectedExecutionHostId: hostId,
      activate: false,
      ...(prompt ? { prompt } : {})
    })
    if (!outcome || 'refused' in outcome) {
      throw new PluginViewExtensionError('action_unavailable', 'Orca cannot start that agent here')
    }
    return { kind: 'chat' }
  }
}
