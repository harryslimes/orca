import { PLUGIN_HOST_API } from '../../../../shared/plugins/workers/plugin-host-api'
import { pluginTabsListResultSchema } from '../../../../shared/plugins/workers/plugin-host-api-tabs'
import { bind, type BoundPluginHostMethod } from './plugin-host-method-bind'
import { pluginHostRenderer } from './plugin-host-runtime-call'

export const PLUGIN_TABS_HANDLERS = {
  'tabs.list': bind(PLUGIN_HOST_API['tabs.list'], async (params, ctx) =>
    pluginTabsListResultSchema.parse(
      await pluginHostRenderer(ctx.services).extension('tabs.list', params ?? {})
    )
  ),
  'tabs.activate': bind(PLUGIN_HOST_API['tabs.activate'], async (params, ctx) => {
    ctx.scope.assertActive()
    await pluginHostRenderer(ctx.services).extension('tabs.activate', params)
    return { activated: true as const }
  })
} satisfies Record<string, BoundPluginHostMethod>
