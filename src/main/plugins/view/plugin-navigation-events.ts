import { ipcMain, type BrowserWindow, type IpcMainEvent } from 'electron'
import { addFanoutListener } from '../../runtime/events/event-listener-fanout'
import { PLUGIN_NAVIGATION_CHANGED_CHANNEL } from '../../../shared/plugins/view/plugin-view-protocol'
import { pluginNavigationHistorySchema } from '../../../shared/plugins/workers/plugin-host-api-navigation'
import type { PluginService } from '../plugin-service'

/** `navigation.changed`: the main window's renderer owns back/forward history and reports each change. */
export function relayPluginNavigationChanges(
  service: Pick<PluginService, 'wantsEvent' | 'emitEvent'>,
  getMainWindow: () => BrowserWindow | null
): () => void {
  const onChanged = (event: IpcMainEvent, raw: unknown): void => {
    const window = getMainWindow()
    if (!window || window.isDestroyed() || event.sender !== window.webContents) {
      return
    }
    if (!service.wantsEvent('navigation.changed')) {
      return
    }
    const parsed = pluginNavigationHistorySchema.safeParse(raw)
    if (parsed.success) {
      service.emitEvent('navigation.changed', parsed.data)
    }
  }
  return addFanoutListener(ipcMain, PLUGIN_NAVIGATION_CHANGED_CHANNEL, onChanged)
}
