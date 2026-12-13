import { z } from 'zod'
import { useAppStore } from '@/store'
import {
  selectFolderWorkspaces,
  selectWorktreesByRepo
} from '@/store/workspaces/catalog/workspace-record-fields'
import {
  getRepoExecutionHostId,
  LOCAL_EXECUTION_HOST_ID,
  parseExecutionHostId,
  type ExecutionHostId
} from '../../../../../../shared/execution-host/execution-host'
import { composeWorktreeHostIdentity } from '../../../../../../shared/worktree/host-qualified-identity'
import { pluginWorkspaceId } from '../../../../../../shared/plugins/workers/plugin-host-api-workspace-methods'
import { folderWorkspaceKey } from '../../../../../../shared/workspace/identity/workspace-scope'
import { getWorktreeVisitTimestamp } from '@/lib/workspace/activation/worktree-visit-recency'
import { activateWorktreeFromSidebar } from '@/lib/workspace/activation/sidebar-worktree-activation'
import { activateAndRevealFolderWorkspaceWithOutcome } from '@/lib/workspace/activation/worktree-activation'
import type { PluginJsonValue } from '../../../../../../shared/plugins/workers/plugin-host-api-storage-schemas'
import { PluginViewExtensionError, type PluginViewExtensionHandlers } from './types'

const projectOpenParams = z.object({ projectId: z.string().min(1) })

/** A paired server's project is `runtime:<environment>|<its repo id>`; any other is its raw repo id. */
function splitProjectId(projectId: string): { hostId: ExecutionHostId | null; repoId: string } {
  const separator = projectId.indexOf('|')
  const host = separator > 0 ? parseExecutionHostId(projectId.slice(0, separator)) : null
  return host?.kind === 'runtime'
    ? { hostId: host.id, repoId: projectId.slice(separator + 1) }
    : { hostId: null, repoId: projectId }
}

const isRuntimeHost = (hostId: ExecutionHostId): boolean => hostId.startsWith('runtime:')

export const handlers: PluginViewExtensionHandlers = {
  'project.open': (params): PluginJsonValue => {
    const parsed = projectOpenParams.safeParse(params)
    if (!parsed.success) {
      throw new PluginViewExtensionError('invalid_params', 'project.open needs a projectId')
    }
    const state = useAppStore.getState()
    const { hostId: runtimeHostId, repoId } = splitProjectId(parsed.data.projectId)
    const repo = (state.repos ?? []).find((candidate) => {
      const host = getRepoExecutionHostId(candidate)
      return runtimeHostId
        ? candidate.id === repoId && host === runtimeHostId
        : candidate.id === repoId && !isRuntimeHost(host)
    })
    if (!repo) {
      return { failure: 'no-project' }
    }
    const repoHost = getRepoExecutionHostId(repo)
    const sameHost = (hostId: ExecutionHostId | undefined | null): boolean =>
      (hostId ?? LOCAL_EXECUTION_HOST_ID) === repoHost
    const worktrees = (selectWorktreesByRepo(state)?.[repo.id] ?? []).filter((worktree) =>
      sameHost(worktree.hostId)
    )
    const folders = (selectFolderWorkspaces(state) ?? []).filter(
      (folder) => folder.projectId === repo.id && sameHost(folder.executionHostId)
    )
    const visits = state.lastVisitedAtByWorktreeId
    const visited = worktrees
      .map((worktree) => ({ worktree, at: getWorktreeVisitTimestamp(visits, worktree) }))
      .filter(
        (entry): entry is { worktree: (typeof worktrees)[number]; at: number } =>
          entry.at !== undefined
      )
      .sort((a, b) => b.at - a.at)[0]?.worktree
    const active = [...worktrees]
      .filter((worktree) => worktree.lastActivityAt)
      .sort((a, b) => b.lastActivityAt - a.lastActivityAt)[0]
    const chosen =
      visited ?? active ?? worktrees.find((worktree) => worktree.isMainWorktree) ?? null

    if (!chosen && folders.length === 0) {
      return { failure: 'no-workspace' }
    }
    if (chosen) {
      const hostId = chosen.hostId ?? LOCAL_EXECUTION_HOST_ID
      void activateWorktreeFromSidebar(chosen.id, hostId).catch(() => undefined)
      return {
        workspaceId: isRuntimeHost(hostId)
          ? composeWorktreeHostIdentity(hostId, chosen.id)
          : pluginWorkspaceId({ id: chosen.id, identityKey: chosen.identity?.key })
      }
    }
    const folder = folders[0]
    const outcome = activateAndRevealFolderWorkspaceWithOutcome(
      folder.id,
      folder.executionHostId ? { executionHostId: folder.executionHostId } : undefined
    )
    if ('refused' in outcome) {
      return { failure: 'no-workspace' }
    }
    const folderKey = folderWorkspaceKey(folder.id)
    return {
      workspaceId:
        folder.executionHostId && isRuntimeHost(folder.executionHostId)
          ? composeWorktreeHostIdentity(folder.executionHostId, folderKey)
          : folderKey
    }
  }
}
