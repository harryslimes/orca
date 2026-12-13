import { parseExecutionHostId, toRuntimeExecutionHostId } from '../../execution-host/execution-host'
import { composeWorktreeHostIdentity } from '../../worktree/host-qualified-identity'

/** A paired Orca server's workspace, as `workspace.list` names it. */
export type PluginRuntimeWorkspace = { hostId: `runtime:${string}`; worktreeId: string }

/** `runtime:<encoded environment>|<the server's own worktree id or folder key>`. */
export function pluginRuntimeWorkspaceId(environmentId: string, worktreeId: string): string {
  return composeWorktreeHostIdentity(toRuntimeExecutionHostId(environmentId), worktreeId)
}

export function runtimeHostPrefix(workspaceId: string) {
  const separator = workspaceId.indexOf('|')
  const prefix = separator > 0 ? workspaceId.slice(0, separator) : ''
  const host = parseExecutionHostId(prefix)
  return host?.kind === 'runtime' ? { host, prefix, rest: workspaceId.slice(separator + 1) } : null
}

/** The server workspace an id names, or null for any id not spelled exactly as listed. */
export function parsePluginRuntimeWorkspaceId(workspaceId: string): PluginRuntimeWorkspace | null {
  const parsed = runtimeHostPrefix(workspaceId)
  // Only the canonical spelling, so one workspace never has two ids.
  if (
    !parsed ||
    !parsed.rest ||
    toRuntimeExecutionHostId(parsed.host.environmentId) !== parsed.prefix
  ) {
    return null
  }
  return { hostId: parsed.host.id, worktreeId: parsed.rest }
}
