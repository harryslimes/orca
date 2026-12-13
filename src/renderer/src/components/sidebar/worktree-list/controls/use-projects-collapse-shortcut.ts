import { useEffect } from 'react'
import { useAppStore } from '@/store/index'
import { selectRailPageHidesWorkspaceList } from '@/components/app-rail/app-rail-layout'
import { addAppKeyListener, removeAppKeyListener } from '@/lib/keyboard/app-keyboard-router'
import { textFieldClaimsActionKey } from '@/lib/keyboard/text-field-shortcut-policy'
import { getShortcutPlatform } from '@/lib/keyboard/shortcut-platform'
import { hasVisibleOverlay } from '@/lib/overlay-interaction/visible-overlay'
import { showTerminalShortcutCaptureNotification } from '@/lib/notifications/terminal-shortcut-capture-notification'
import { keybindingMatchesAction } from '../../../../../../shared/keybindings/matching'
import {
  ModifierDoubleTapDetector,
  toModifierDoubleTapEvent
} from '../../../../../../shared/keybindings/modifier-double-tap-detector'

const ACTION_ID = 'sidebar.projects.toggleCollapse'

/** Runnable collapse-all and expand-all: the list sets every project to `collapsed` unless it already is. */
export const PROJECTS_COLLAPSE_REQUEST_EVENT = 'orca:projects-collapse-request'

function canToggleProjects(): boolean {
  const state = useAppStore.getState()
  return (
    state.activeModal === 'none' &&
    // Why: a rail page hides the list (still mounted); folding it there would change a preference the user cannot see.
    !selectRailPageHidesWorkspaceList(state) &&
    !hasVisibleOverlay({ ignoreMatches: '[data-contextual-tour-panel="projects-collapse-all"]' }) &&
    !document.querySelector('[data-shortcut-recorder-active]')
  )
}

export function useProjectsCollapseShortcut(
  enabled: boolean,
  onToggle: () => void,
  allCollapsed: boolean
): void {
  useEffect(() => {
    if (!enabled) {
      return
    }
    const onRequest = (event: Event): void => {
      if (!(event instanceof CustomEvent) || typeof event.detail?.collapsed !== 'boolean') {
        return
      }
      if (event.detail.collapsed !== allCollapsed && canToggleProjects()) {
        onToggle()
      }
    }
    const doubleTapDetector = new ModifierDoubleTapDetector()
    const processDoubleTap = (event: KeyboardEvent) =>
      doubleTapDetector.process(
        toModifierDoubleTapEvent({
          type: event.type === 'keydown' ? 'keyDown' : 'keyUp',
          code: event.code,
          key: event.key,
          shift: event.shiftKey,
          control: event.ctrlKey,
          alt: event.altKey,
          meta: event.metaKey,
          isAutoRepeat: event.repeat
        }),
        Date.now()
      )
    const onKeyDown = (event: KeyboardEvent): void => {
      if (
        event.defaultPrevented ||
        event.repeat ||
        event.isComposing ||
        event.key === 'Process' ||
        event.getModifierState('AltGraph')
      ) {
        return
      }
      const detected = processDoubleTap(event)
      const input = detected ? { doubleTapModifier: detected.modifier } : event
      const { keybindings, settings } = useAppStore.getState()
      const platform = getShortcutPlatform()
      const context =
        event.target instanceof HTMLElement &&
        event.target.classList.contains('xterm-helper-textarea')
          ? 'terminal'
          : 'app'
      const terminalShortcutPolicy = settings?.terminalShortcutPolicy
      if (
        !keybindingMatchesAction(ACTION_ID, input, platform, keybindings, {
          context,
          terminalShortcutPolicy
        }) ||
        textFieldClaimsActionKey(event, ACTION_ID) ||
        !canToggleProjects()
      ) {
        return
      }
      event.preventDefault()
      event.stopPropagation()
      if (context === 'terminal' && (terminalShortcutPolicy ?? 'orca-first') === 'orca-first') {
        showTerminalShortcutCaptureNotification({ actionId: ACTION_ID, platform, keybindings })
      }
      onToggle()
    }
    const onKeyUp = (event: KeyboardEvent): void => {
      processDoubleTap(event)
    }
    const onBlur = (): void => doubleTapDetector.reset()
    addAppKeyListener('keydown', onKeyDown)
    addAppKeyListener('keyup', onKeyUp)
    window.addEventListener('blur', onBlur)
    window.addEventListener(PROJECTS_COLLAPSE_REQUEST_EVENT, onRequest)
    const unsubscribeGuestShortcut = window.api.ui.onToggleProjectsCollapse?.(() => {
      if (canToggleProjects()) {
        onToggle()
      }
    })
    return () => {
      unsubscribeGuestShortcut?.()
      removeAppKeyListener('keydown', onKeyDown)
      removeAppKeyListener('keyup', onKeyUp)
      window.removeEventListener('blur', onBlur)
      window.removeEventListener(PROJECTS_COLLAPSE_REQUEST_EVENT, onRequest)
    }
  }, [enabled, onToggle, allCollapsed])
}
