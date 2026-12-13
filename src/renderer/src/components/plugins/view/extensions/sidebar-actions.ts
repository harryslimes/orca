import { z } from 'zod'
import { useAppStore } from '@/store'
import { getRepoExecutionHostId } from '../../../../../../shared/execution-host/execution-host'
import { PluginViewExtensionError, type PluginViewExtensionHandlers } from './types'

const repoParams = z.object({ repoId: z.string().min(1), hostId: z.string().min(1) })
const setCollapsedParams = repoParams.extend({ collapsed: z.boolean() })

function findRepo(params: z.infer<typeof repoParams>) {
  return (useAppStore.getState().repos ?? []).find(
    (repo) => repo.id === params.repoId && getRepoExecutionHostId(repo) === params.hostId
  )
}

function parseOrRefuse<T extends z.ZodType>(schema: T, params: unknown): z.infer<T> {
  const parsed = schema.safeParse(params)
  if (!parsed.success) {
    throw new PluginViewExtensionError('invalid_params', 'this project action needs a project id')
  }
  return parsed.data
}

export const handlers: PluginViewExtensionHandlers = {
  'project.setCollapsed': (params) => {
    const input = parseOrRefuse(setCollapsedParams, params)
    const repo = findRepo(input)
    if (!repo) {
      throw new PluginViewExtensionError('not_found', 'no project has this id')
    }
    // Why: the header's own key, so the fold is the one the chevron toggles.
    const key = `repo:${repo.id}`
    const state = useAppStore.getState()
    if (state.collapsedGroups.has(key) !== input.collapsed) {
      state.toggleCollapsedGroup(key)
    }
    return { hostId: input.hostId }
  },
  'project.remove': (params) => {
    const input = parseOrRefuse(repoParams, params)
    const repo = findRepo(input)
    if (!repo) {
      throw new PluginViewExtensionError('not_found', 'no project has this id')
    }
    // Why: the same confirmation the project menu's Remove Project opens; nothing is removed here.
    useAppStore.getState().openModal('confirm-remove-folder', {
      repoId: repo.id,
      displayName: repo.displayName,
      hostId: getRepoExecutionHostId(repo)
    })
    return { hostId: input.hostId }
  }
}
