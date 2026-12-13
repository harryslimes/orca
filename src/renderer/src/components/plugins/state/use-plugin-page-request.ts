import { useEffect } from 'react'
import type { PluginHostListEntry } from '../../../../../shared/plugins/plugin-list-entry'
import { usePluginPreviewRequestStore } from '@/store/plugins/navigation/plugin-preview-request'

type PluginPageRequestTargets = {
  loading: boolean
  plugins: readonly PluginHostListEntry[]
  openPage: (pluginKey: string) => void
}

/** Opens the installed plugin a `requestPluginPage` asked for, once the list has loaded. */
export function usePluginPageRequest({
  loading,
  plugins,
  openPage
}: PluginPageRequestTargets): void {
  const requestedPluginPage = usePluginPreviewRequestStore((state) => state.pluginPage)
  useEffect(() => {
    if (!requestedPluginPage || loading) {
      return
    }
    usePluginPreviewRequestStore.setState({ pluginPage: null })
    if (plugins.some((plugin) => plugin.pluginKey === requestedPluginPage)) {
      openPage(requestedPluginPage)
    }
  }, [requestedPluginPage, loading, plugins, openPage])
}
