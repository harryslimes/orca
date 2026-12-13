import { useSyncExternalStore } from 'react'
import type { TabGroupLayoutNode } from '../../../../../shared/workspace-layout/tab-groups/tab-types'

export type MaximizedPane = { worktreeId: string; groupId: string }

// Why: the split tree is never edited while maximized, so restoring is just dropping this record.
let maximized: MaximizedPane | null = null
const listeners = new Set<() => void>()

function setMaximized(next: MaximizedPane | null): void {
  maximized = next
  listeners.forEach((listener) => listener())
}

export function subscribeMaximizedPane(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function getMaximizedPane(): MaximizedPane | null {
  return maximized
}

function layoutHasGroup(node: TabGroupLayoutNode, groupId: string): boolean {
  return node.type === 'leaf'
    ? node.groupId === groupId
    : layoutHasGroup(node.first, groupId) || layoutHasGroup(node.second, groupId)
}

/** Maximizes the focused group, or restores the layout if this worktree is already maximized. */
export function togglePaneMaximize(
  worktreeId: string,
  focusedGroupId: string | undefined,
  layout: TabGroupLayoutNode
): boolean {
  if (maximized?.worktreeId === worktreeId) {
    setMaximized(null)
    return true
  }
  if (!focusedGroupId || layout.type === 'leaf' || !layoutHasGroup(layout, focusedGroupId)) {
    return false
  }
  setMaximized({ worktreeId, groupId: focusedGroupId })
  return true
}

/** Shows only the maximized group while it stays focused; moving focus elsewhere restores the split. */
export function layoutWhileMaximized(
  worktreeId: string,
  focusedGroupId: string | undefined,
  layout: TabGroupLayoutNode
): TabGroupLayoutNode {
  if (!maximized || maximized.worktreeId !== worktreeId) {
    return layout
  }
  if (focusedGroupId !== maximized.groupId || !layoutHasGroup(layout, maximized.groupId)) {
    maximized = null
    return layout
  }
  return { type: 'leaf', groupId: maximized.groupId }
}

/** Re-renders the caller when maximize toggles, so the split view picks up the filtered layout. */
export function usePaneMaximizeSubscription(): void {
  useSyncExternalStore(subscribeMaximizedPane, getMaximizedPane)
}
