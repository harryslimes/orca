import type { PluginServiceOptions } from '../plugin-service-options'
import type { createPluginContentPacks } from '../contributions/plugin-content-pack-registry'
import type { LazyPluginWorkerController } from '../workers/lazy-plugin-worker-controller'
import { pluginPolicyBlockError } from './plugin-activation-policy'

export function pluginActivationError(
  options: PluginServiceOptions,
  contentPacks: ReturnType<typeof createPluginContentPacks>,
  workers: LazyPluginWorkerController,
  pluginKey: string
): string | null {
  return (
    pluginPolicyBlockError(options, pluginKey) ??
    contentPacks.error(pluginKey) ??
    workers.activationError(pluginKey)
  )
}
