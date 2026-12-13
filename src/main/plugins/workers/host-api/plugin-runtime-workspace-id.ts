import { PluginHostCallError } from './plugin-host-call-scope'
import { runtimeHostPrefix } from '../../../../shared/plugins/workers/plugin-runtime-workspace-id'

export {
  parsePluginRuntimeWorkspaceId,
  pluginRuntimeWorkspaceId,
  type PluginRuntimeWorkspace
} from '../../../../shared/plugins/workers/plugin-runtime-workspace-id'

/** Refuses a paired server's workspace id where only this Orca's own workspaces are reachable;
 *  passed on as `id:<it>`, it could match a local row recorded with that host. */
export function assertNotPluginRuntimeWorkspaceId(workspaceId: string): void {
  if (runtimeHostPrefix(workspaceId)) {
    throw new PluginHostCallError(
      'invalid_params',
      'this workspace is on a paired Orca server; only workspace.open takes its id'
    )
  }
}
