/** Host API 1.11 handlers for opening projects (OR-11): the window picks and opens the workspace. */
import { z } from 'zod'
import { lazyZodSchema } from '../../../../shared/schema/lazy-zod-schema'
import { PLUGIN_HOST_API } from '../../../../shared/plugins/workers/plugin-host-api'
import { bind, type BoundPluginHostMethod } from './plugin-host-method-bind'
import { PluginHostCallError } from './plugin-host-call-scope'
import { pluginHostRenderer } from './plugin-host-runtime-call'

const api = PLUGIN_HOST_API

const projectOpenAnswer = lazyZodSchema(() =>
  z.union([
    z.object({ workspaceId: z.string().min(1) }),
    z.object({ failure: z.enum(['no-project', 'no-workspace']) })
  ])
)
const FAILURE_MESSAGES = {
  'no-project': 'no project has this id',
  'no-workspace': 'this project has no workspace'
} as const

export const PLUGIN_PROJECT_OPEN_HANDLERS = {
  'project.open': bind(api['project.open'], async ({ projectId }, ctx) => {
    ctx.scope.assertActive()
    const answer = projectOpenAnswer.parse(
      await pluginHostRenderer(ctx.services).extension('project.open', { projectId })
    )
    if ('failure' in answer) {
      throw new PluginHostCallError('action_failed', FAILURE_MESSAGES[answer.failure])
    }
    return { opened: true as const, workspaceId: answer.workspaceId }
  })
} satisfies Record<string, BoundPluginHostMethod>
