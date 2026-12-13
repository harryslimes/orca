import type { PluginCommandRegistration } from './plugin-command-registry'

export type PluginCommandCatalogEntry = {
  pluginKey: string
  commandId: string
  title: string
  callableByPlugins: boolean
}

export type PluginCommandCatalogSink = {
  list(): PluginCommandCatalogEntry[]
  /** `callerPluginKey` is the plugin running it, passed to the command's handler. */
  invoke(
    pluginKey: string,
    commandId: string,
    args: unknown,
    callerPluginKey: string
  ): Promise<unknown>
}

let sink: PluginCommandCatalogSink | null = null

export function setPluginCommandCatalogSink(next: PluginCommandCatalogSink | null): void {
  sink = next
}

export function getPluginCommandCatalogSink(): PluginCommandCatalogSink | null {
  return sink
}

export function connectPluginCommandCatalog(
  registry: { list(): readonly PluginCommandRegistration[] },
  service: {
    invokeCommand(
      key: string,
      commandId: string,
      args?: unknown,
      startBy?: number,
      callerPluginKey?: string
    ): Promise<unknown>
  }
): void {
  setPluginCommandCatalogSink({
    list: () =>
      registry
        .list()
        .filter((command) => command.handler.type === 'worker')
        .map((command) => ({
          pluginKey: command.pluginKey,
          commandId: command.id,
          title: command.title,
          callableByPlugins: command.callableByPlugins
        })),
    invoke: (pluginKey, commandId, args, callerPluginKey) =>
      service.invokeCommand(pluginKey, commandId, args, undefined, callerPluginKey)
  })
}

export function disconnectPluginCommandCatalog(): void {
  setPluginCommandCatalogSink(null)
}
