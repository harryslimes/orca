import { useEffect } from 'react'
import { appStoreActions } from '@/store/actions'
import type { Bot } from '../../../../shared/bot-types'

/** Runnable expand-all and collapse-all for a bot's chats in the sidebar: each bot's list folds its own chats. */
export const BOT_CHATS_FOLD_REQUEST_EVENT = 'orca:bot-chats-fold-request'

export function useBotSidebarChatsFoldRequest(bot: Bot, chatIds: readonly string[]): void {
  useEffect(() => {
    const onRequest = (event: Event): void => {
      if (!(event instanceof CustomEvent) || typeof event.detail?.open !== 'boolean') {
        return
      }
      for (const chatId of chatIds) {
        appStoreActions.setBotChatFold(
          bot.hostId,
          bot.id,
          chatId,
          event.detail.open ? 'open' : 'folded'
        )
      }
    }
    window.addEventListener(BOT_CHATS_FOLD_REQUEST_EVENT, onRequest)
    return () => window.removeEventListener(BOT_CHATS_FOLD_REQUEST_EVENT, onRequest)
  }, [bot.hostId, bot.id, chatIds])
}
