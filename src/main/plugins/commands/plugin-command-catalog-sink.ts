import type { PluginCommandRegistration } from './plugin-command-registry'

export type PluginCommandCatalogEntry = {
  pluginKey: string
  commandId: string
  title: string
  callableByPlugins: boolean
}

export type PluginCommandCatalogSink = {
  list(): PluginCommandCatalogEntry[]
  invoke(pluginKey: string, commandId: string, args: unknown): Promise<unknown>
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
  invoke: PluginCommandCatalogSink['invoke']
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
    invoke
  })
}

export function disconnectPluginCommandCatalog(): void {
  setPluginCommandCatalogSink(null)
}
