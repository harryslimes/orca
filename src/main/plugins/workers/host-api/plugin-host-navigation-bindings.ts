import {
  PLUGIN_NAVIGATION_API,
  pluginNavigationHistorySchema,
  pluginNavigationStepResultSchema
} from '../../../../shared/plugins/workers/plugin-host-api-navigation'
import { bind, type BoundPluginHostMethod } from './plugin-host-method-bind'
import { pluginHostRenderer } from './plugin-host-runtime-call'

/** Host API 1.11: the window's back/forward history lives in the renderer, which moves it. */
export const PLUGIN_NAVIGATION_HANDLERS = {
  'navigation.back': bind(PLUGIN_NAVIGATION_API['navigation.back'], async (params, ctx) => {
    ctx.scope.assertActive()
    return pluginNavigationStepResultSchema.parse(
      await pluginHostRenderer(ctx.services).extension('navigation.back', params ?? {})
    )
  }),
  'navigation.forward': bind(PLUGIN_NAVIGATION_API['navigation.forward'], async (params, ctx) => {
    ctx.scope.assertActive()
    return pluginNavigationStepResultSchema.parse(
      await pluginHostRenderer(ctx.services).extension('navigation.forward', params ?? {})
    )
  }),
  'navigation.history': bind(PLUGIN_NAVIGATION_API['navigation.history'], async (_params, ctx) =>
    pluginNavigationHistorySchema.parse(
      await pluginHostRenderer(ctx.services).extension('navigation.history', {})
    )
  )
} satisfies Record<string, BoundPluginHostMethod>
