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

function subscribeMaximizedPane(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function layoutHasGroup(node: TabGroupLayoutNode, groupId: string): boolean {
  return node.type === 'leaf'
    ? node.groupId === groupId
    : layoutHasGroup(node.first, groupId) || layoutHasGroup(node.second, groupId)
}

/** Maximizes the group, or restores the layout if any group of this worktree is already maximized. */
export function togglePaneMaximize(
  worktreeId: string,
  groupId: string | undefined,
  layout: TabGroupLayoutNode
): boolean {
  if (maximized?.worktreeId === worktreeId) {
    setMaximized(null)
    return true
  }
  if (!groupId || layout.type === 'leaf' || !layoutHasGroup(layout, groupId)) {
    return false
  }
  setMaximized({ worktreeId, groupId })
  return true
}

export function clearPaneMaximize(): void {
  if (maximized) {
    setMaximized(null)
  }
}

/** Pure: only the maximized group while it stays focused; otherwise the full split tree. */
export function layoutWhileMaximized(
  pane: MaximizedPane | null,
  worktreeId: string,
  focusedGroupId: string | undefined,
  layout: TabGroupLayoutNode
): TabGroupLayoutNode {
  if (!pane || pane.worktreeId !== worktreeId || focusedGroupId !== pane.groupId) {
    return layout
  }
  return layoutHasGroup(layout, pane.groupId) ? { type: 'leaf', groupId: pane.groupId } : layout
}

/** Re-renders the caller when maximize toggles. */
export function useMaximizedPane(): MaximizedPane | null {
  return useSyncExternalStore(subscribeMaximizedPane, () => maximized)
}
