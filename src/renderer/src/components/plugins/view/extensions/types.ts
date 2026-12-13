import type { PluginJsonValue } from '../../../../../../shared/plugins/workers/plugin-host-api-storage-schemas'

export type PluginViewExtensionHandler = (
  params: PluginJsonValue
) => Promise<PluginJsonValue> | PluginJsonValue

export type PluginViewExtensionHandlers = Record<string, PluginViewExtensionHandler>

export class PluginViewExtensionError extends Error {
  constructor(
    readonly code: 'not_found' | 'action_unavailable' | 'invalid_params',
    message: string
  ) {
    super(message)
  }
}
