/** Host API 1.11 handlers for listing and opening settings pages (OR-5). */
import { PLUGIN_HOST_API } from '../../../../shared/plugins/workers/plugin-host-api'
import {
  settingsOpenResult,
  settingsPagesResult
} from '../../../../shared/plugins/workers/plugin-host-api-settings-pages'
import { bind, type BoundPluginHostMethod } from './plugin-host-method-bind'
import { pluginHostRenderer as renderer } from './plugin-host-runtime-call'

export const PLUGIN_SETTINGS_PAGES_HANDLERS = {
  'settings.pages': bind(PLUGIN_HOST_API['settings.pages'], async (_params, ctx) =>
    settingsPagesResult.parse(await renderer(ctx.services).extension('settings.pages', {}))
  ),
  'settings.open': bind(PLUGIN_HOST_API['settings.open'], async (params, ctx) => {
    ctx.scope.assertActive()
    return settingsOpenResult.parse(
      await renderer(ctx.services).extension('settings.open', { page: params?.page ?? null })
    )
  })
} satisfies Record<string, BoundPluginHostMethod>
