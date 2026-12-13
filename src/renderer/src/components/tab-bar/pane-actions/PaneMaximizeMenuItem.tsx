import { Maximize2 } from 'lucide-react'
import { ContextMenuItem, ContextMenuShortcut } from '@/components/ui/context-menu'
import { useAppStore } from '@/store/index'
import { useOptionalShortcutLabel } from '@/lib/keyboard/useShortcutLabel'
import { useTranslate } from '@/i18n/use-translate'
import { togglePaneMaximize } from '@/lib/workspace/layout/pane-maximize'

export function PaneMaximizeMenuItem({
  worktreeId,
  groupId,
  onActivate
}: {
  worktreeId: string
  groupId: string
  onActivate: () => void
}): React.JSX.Element {
  const t = useTranslate()
  const shortcut = useOptionalShortcutLabel('pane.toggleMaximize')
  return (
    <ContextMenuItem
      onSelect={() => {
        // Why: focus the tab's group first so the maximized view keeps it rather than restoring.
        onActivate()
        const layout = useAppStore.getState().layoutByWorktree[worktreeId]
        if (layout) {
          togglePaneMaximize(worktreeId, groupId, layout)
        }
      }}
    >
      <Maximize2 className="size-3.5" />
      {t('auto.components.tab.bar.PaneMaximizeMenuItem.toggle', 'Maximize / Restore Pane')}
      {shortcut ? <ContextMenuShortcut>{shortcut}</ContextMenuShortcut> : null}
    </ContextMenuItem>
  )
}
