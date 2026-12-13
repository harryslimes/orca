import { PLUGIN_HOST_API } from '../../../../shared/plugins/workers/plugin-host-api'
import { bind, type BoundPluginHostMethod } from './plugin-host-method-bind'
import { pluginHostRenderer, pluginHostRpc as rpc } from './plugin-host-runtime-call'
import { resolvePluginProject } from './plugin-host-project-target'

const api = PLUGIN_HOST_API
const HINT = 'pass the hostId project.list gives'

export const PLUGIN_SIDEBAR_ACTION_HANDLERS = {
  'project.setCollapsed': bind(api['project.setCollapsed'], async (params, ctx) => {
    ctx.scope.assertActive()
    const project = await resolvePluginProject(
      rpc(ctx.services),
      params.projectId,
      params.hostId,
      HINT
    )
    await pluginHostRenderer(ctx.services).extension('project.setCollapsed', {
      repoId: project.id,
      hostId: project.ownerHostId,
      collapsed: params.collapsed
    })
    return { hostId: project.ownerHostId }
  }),
  'project.remove': bind(api['project.remove'], async (params, ctx) => {
    ctx.scope.assertActive()
    const project = await resolvePluginProject(
      rpc(ctx.services),
      params.projectId,
      params.hostId,
      HINT
    )
    await pluginHostRenderer(ctx.services).extension('project.remove', {
      repoId: project.id,
      hostId: project.ownerHostId
    })
    return { hostId: project.ownerHostId }
  }),
  'appSettings.set': bind(api['appSettings.set'], async ({ key, value }, ctx) => {
    ctx.scope.assertActive()
    await pluginHostRenderer(ctx.services).extension('appSettings.set', { key, value })
    return { key }
  })
} satisfies Record<string, BoundPluginHostMethod>
