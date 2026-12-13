import { z } from 'zod'
import { lazyZodSchema } from '../../../../shared/schema/lazy-zod-schema'
import { PLUGIN_HOST_API } from '../../../../shared/plugins/workers/plugin-host-api'
import { bind, type BoundPluginHostMethod } from './plugin-host-method-bind'
import { PluginHostCallError } from './plugin-host-call-scope'
import { pluginHostRenderer, pluginHostRpc } from './plugin-host-runtime-call'

const pluginListAnswer = lazyZodSchema(() =>
  z.array(
    z.object({
      pluginKey: z.string(),
      status: z.string(),
      panels: z.array(z.object({ id: z.string() }))
    })
  )
)

const LIVE_STATUSES: ReadonlySet<string> = new Set(['running', 'idle', 'restarting'])

export const PLUGIN_PANEL_OPEN_HANDLERS = {
  'plugin.openPanel': bind(PLUGIN_HOST_API['plugin.openPanel'], async (params, ctx) => {
    ctx.scope.assertActive()
    const listed = pluginListAnswer.parse(await pluginHostRpc(ctx.services)('plugins.list', null))
    const entry = listed.find(
      (candidate) => candidate.pluginKey === params.pluginKey && LIVE_STATUSES.has(candidate.status)
    )
    if (!entry?.panels.some((panel) => panel.id === params.panelId)) {
      throw new PluginHostCallError('action_failed', 'no enabled plugin has this panel')
    }
    await pluginHostRenderer(ctx.services).openPanel(params.pluginKey, params.panelId)
    return { opened: true as const }
  })
} satisfies Record<string, BoundPluginHostMethod>
