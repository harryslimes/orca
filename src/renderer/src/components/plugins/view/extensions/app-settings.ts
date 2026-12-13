import { z } from 'zod'
import { useAppStore } from '@/store'
import { applyDocumentTheme } from '@/app-shell/appearance/document-theme'
import { resolvePaintedTheme } from '@/app-shell/appearance/terminal-app-theme'
import { PluginViewExtensionError, type PluginViewExtensionHandlers } from './types'

const themeParams = z.object({
  key: z.literal('theme'),
  value: z.enum(['light', 'dark', 'system'])
})

export const handlers: PluginViewExtensionHandlers = {
  'appSettings.set': (params) => {
    const parsed = themeParams.safeParse(params)
    if (!parsed.success) {
      throw new PluginViewExtensionError('invalid_params', 'only the theme can be set')
    }
    const state = useAppStore.getState()
    if (!state.settings) {
      throw new PluginViewExtensionError('action_unavailable', 'Orca settings are not loaded yet')
    }
    const theme = parsed.data.value
    // Why: the Appearance page's own change: save the setting, then paint the document.
    void state.updateSettings({ theme })
    applyDocumentTheme(resolvePaintedTheme({ ...state.settings, theme }, theme))
    return { key: 'theme' }
  }
}
