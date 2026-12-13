import {
  PLUGIN_UI_STATE_API,
  pluginUiStateSchema
} from '../../../../shared/plugins/workers/plugin-host-api-ui-state'
import { bind } from './plugin-host-method-bind'
import { pluginHostRenderer } from './plugin-host-runtime-call'

/** Host API 1.11: reads the window's UI state through the renderer, which owns it. */
export const PLUGIN_UI_STATE_HANDLERS = {
  'ui.readState': bind(PLUGIN_UI_STATE_API['ui.readState'], async (_params, { services }) =>
    pluginUiStateSchema.parse(await pluginHostRenderer(services).extension('ui.readState', {}))
  )
}
