import { z } from 'zod'
import { useAppStore } from '@/store'
import { getExecutionHostIdForWorktree } from '@/lib/workspace/ownership/worktree-runtime-owner'
import { ownWorkspaceValues } from '@/lib/workspace/ownership/own-workspace-entries'
import { runtimeRpcTargetForAuthorityKey } from '@/runtime/rpc/targets/runtime-client-target'
import { callStructuredAgentSession } from '@/runtime/native-chat/requests/structured-agent-session-call'
import { supportsStructuredAgentSessionQuestionAnswers } from '@/runtime/native-chat/host-capabilities/structured-agent-session-host-support'
import { getStructuredAgentSessionReadOwner } from '../../../native-chat/session/structured/read/structured-agent-session-read-owner'
import type { StructuredAgentSessionReadSnapshot } from '../../../native-chat/session/structured/read/structured-agent-session-read-owner-contract'
import { structuredSessionOperationId } from '../../../native-chat/session/structured/writes/structured-agent-session-operation-id'
import { PLUGIN_AGENT_PROMPT_TITLE_MAX } from '../../../../../../shared/plugins/workers/plugin-host-api-agent-respond'
import { sliceAtCodeUnitLimit } from '../../../../../../shared/text/surrogate-safe-text-slice'
import { structuredAgentSessionPayloadFingerprint } from '../../../../../../shared/agent-session/lifecycle/operations/structured-agent-session-mutation'
import {
  pendingStructuredSessionPrompts,
  type StructuredPromptItem
} from '../../../../../../shared/agent-session/view/structured-agent-session-message-projection'
import {
  agentSessionPromptQuestions,
  legacyAgentSessionSelectedOptionId,
  type AgentSessionQuestionAnswer
} from '../../../../../../shared/agent-session/requests/prompts/agent-session-question-answer'
import type { AgentSessionMutationResult } from '../../../../../../shared/agent-session/agent-session-wire'
import type { RuntimeClientTarget } from '../../../../../../shared/remote-runtime/host-catalog/runtime-client-target'
import { PluginViewExtensionError, type PluginViewExtensionHandlers } from './types'

const READY_TIMEOUT_MS = 5000

const pendingParams = z.object({ orcaSessionId: z.string().min(1) })
const respondParams = z.object({
  orcaSessionId: z.string().min(1),
  promptId: z.string().min(1),
  optionId: z.string().min(1).optional(),
  text: z.string().min(1).optional()
})

function targetForWorktree(worktreeId: string): RuntimeClientTarget {
  return (
    runtimeRpcTargetForAuthorityKey(
      getExecutionHostIdForWorktree(useAppStore.getState(), worktreeId)
    ) ?? { kind: 'local' }
  )
}

/** The host of the chat a live agent row or an open chat tab names; refused when this desktop knows neither, since guessing a host would ask the wrong one. */
function chatTarget(orcaSessionId: string): RuntimeClientTarget {
  const state = useAppStore.getState()
  for (const row of state.agentStatusByPaneKey.values()) {
    if (row?.orcaSessionId === orcaSessionId && row.worktreeId) {
      return targetForWorktree(row.worktreeId)
    }
  }
  const tab = ownWorkspaceValues(state.unifiedTabsByWorktree)
    .flat()
    .find((entry) => entry.contentType === 'agent-session' && entry.entityId === orcaSessionId)
  if (tab) {
    return targetForWorktree(tab.worktreeId)
  }
  throw new PluginViewExtensionError(
    'not_found',
    'no running agent or open tab on this desktop shows this chat; open it in Orca first'
  )
}

/** Reads the chat without showing it: the same owner the chat uses, held only for this call. */
function readChat<T>(
  orcaSessionId: string,
  read: (snapshot: StructuredAgentSessionReadSnapshot, target: RuntimeClientTarget) => Promise<T>
): Promise<T> {
  const target = chatTarget(orcaSessionId)
  const owner = getStructuredAgentSessionReadOwner(orcaSessionId, target)
  const releaseRetain = owner.retain()
  const stopActivation = owner.activate({
    getState: useAppStore.getState,
    subscribeRetryNow: () => () => {}
  })
  return waitForCurrent(owner)
    .then((snapshot) => read(snapshot, target))
    .finally(() => {
      stopActivation()
      releaseRetain()
    })
}

function waitForCurrent(
  owner: ReturnType<typeof getStructuredAgentSessionReadOwner>
): Promise<StructuredAgentSessionReadSnapshot> {
  return new Promise((resolve, reject) => {
    let unsubscribe = (): void => {}
    const check = (): void => {
      const snapshot = owner.getSnapshot()
      if (snapshot.current) {
        clearTimeout(timer)
        unsubscribe()
        resolve(snapshot)
      }
    }
    const timer = setTimeout(() => {
      unsubscribe()
      reject(new PluginViewExtensionError('action_unavailable', 'the chat has not loaded yet'))
    }, READY_TIMEOUT_MS)
    unsubscribe = owner.subscribe(check)
    check()
  })
}

function waitingPrompt(snapshot: StructuredAgentSessionReadSnapshot): StructuredPromptItem | null {
  const [prompt] = pendingStructuredSessionPrompts({
    journalItems: snapshot.state.items,
    currentRequests: snapshot.state.currentRequests,
    actionablePromptIds: snapshot.state.actionablePromptIds
  })
  return prompt ?? null
}

function describePrompt(item: StructuredPromptItem) {
  const { body } = item
  const promptId = item.itemId
  if (body.kind === 'approval') {
    return {
      promptId,
      kind: 'approval' as const,
      title: sliceAtCodeUnitLimit(body.title, PLUGIN_AGENT_PROMPT_TITLE_MAX),
      options: body.options.map((option) => ({ id: option.id, label: option.label })),
      allowsText: false
    }
  }
  const questions = agentSessionPromptQuestions(body)
  const single = questions.length === 1 ? questions[0] : undefined
  return {
    promptId,
    kind: 'question' as const,
    title: sliceAtCodeUnitLimit(body.question, PLUGIN_AGENT_PROMPT_TITLE_MAX),
    options: (single?.options ?? []).map((option) => ({ id: option.id, label: option.label })),
    allowsText: single?.freeTextQuestionId !== undefined
  }
}

type RespondResult = { answered: true } | { answered: false; reason: string }

async function respond(params: z.infer<typeof respondParams>): Promise<RespondResult> {
  return readChat(params.orcaSessionId, async (snapshot, target): Promise<RespondResult> => {
    const item = waitingPrompt(snapshot)
    if (!item || item.itemId !== params.promptId) {
      return { answered: false, reason: 'the prompt is no longer waiting' }
    }
    if (snapshot.state.fence === null) {
      throw new PluginViewExtensionError('action_unavailable', 'the chat is not ready to answer')
    }
    const { body } = item
    const promptTarget = { itemId: item.itemId, expectedRevision: item.revision }
    let method: string
    let fields: Record<string, unknown>
    if (body.kind === 'approval') {
      if (params.optionId === undefined || params.text !== undefined) {
        throw new PluginViewExtensionError('invalid_params', 'an approval takes an option id only')
      }
      if (!body.options.some((option) => option.id === params.optionId)) {
        throw new PluginViewExtensionError('invalid_params', 'no option has this id')
      }
      method = 'agentSession.respondToApproval'
      fields = { ...promptTarget, optionId: params.optionId }
    } else {
      const questions = agentSessionPromptQuestions(body)
      const single = questions.length === 1 ? questions[0] : undefined
      if (!single) {
        throw new PluginViewExtensionError(
          'action_unavailable',
          'this question has several parts; answer it in the chat'
        )
      }
      let answers: AgentSessionQuestionAnswer[]
      if (params.optionId !== undefined && params.text === undefined) {
        if (!single.options.some((option) => option.id === params.optionId)) {
          throw new PluginViewExtensionError('invalid_params', 'no option has this id')
        }
        answers = [{ questionId: single.id, optionIds: [params.optionId] }]
      } else if (params.text !== undefined && params.optionId === undefined) {
        if (single.freeTextQuestionId === undefined) {
          throw new PluginViewExtensionError(
            'invalid_params',
            'this question takes no typed answer'
          )
        }
        answers = [{ questionId: single.id, optionIds: [], other: params.text }]
      } else {
        throw new PluginViewExtensionError('invalid_params', 'give one of optionId or text')
      }
      method = 'agentSession.respondToQuestion'
      if (await supportsStructuredAgentSessionQuestionAnswers(target)) {
        fields = { ...promptTarget, answers }
      } else {
        const optionId = legacyAgentSessionSelectedOptionId(body, answers)
        if (optionId === null) {
          throw new PluginViewExtensionError('invalid_params', 'this answer cannot be sent')
        }
        fields = { ...promptTarget, optionId }
      }
    }
    const fingerprintMethod = `agentSession.respondTo:${body.kind}`
    const sent = await callStructuredAgentSession<AgentSessionMutationResult<unknown>>(
      target,
      method,
      {
        envelope: {
          sessionId: params.orcaSessionId,
          clientOperationId: structuredSessionOperationId(),
          expectedRuntimeFence: snapshot.state.fence,
          payloadFingerprint: structuredAgentSessionPayloadFingerprint({
            method: fingerprintMethod,
            sessionId: params.orcaSessionId,
            fields
          })
        },
        ...fields
      }
    ).catch((error: unknown) => {
      throw new PluginViewExtensionError(
        'action_unavailable',
        error instanceof Error ? error.message : String(error)
      )
    })
    if (!sent.ok) {
      return { answered: false, reason: sent.refusal.message }
    }
    return { answered: true }
  })
}

export const handlers: PluginViewExtensionHandlers = {
  'agent.pendingPrompt': async (params) => {
    const parsed = pendingParams.safeParse(params)
    if (!parsed.success) {
      throw new PluginViewExtensionError('invalid_params', 'orcaSessionId is required')
    }
    return readChat(parsed.data.orcaSessionId, async (snapshot) => {
      const item = waitingPrompt(snapshot)
      return { pending: item ? describePrompt(item) : null }
    })
  },
  'agent.respond': async (params) => {
    const parsed = respondParams.safeParse(params)
    if (!parsed.success) {
      throw new PluginViewExtensionError(
        'invalid_params',
        'orcaSessionId and promptId are required'
      )
    }
    return respond(parsed.data)
  }
}
