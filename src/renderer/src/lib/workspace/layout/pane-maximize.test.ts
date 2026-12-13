import { describe, expect, it } from 'vitest'
import type { TabGroupLayoutNode } from '../../../../../shared/workspace-layout/tab-groups/tab-types'
import { clearPaneMaximize, layoutWhileMaximized, togglePaneMaximize } from './pane-maximize'

const layout: TabGroupLayoutNode = {
  type: 'split',
  direction: 'horizontal',
  ratio: 0.3,
  first: { type: 'leaf', groupId: 'terminal-group' },
  second: {
    type: 'split',
    direction: 'vertical',
    ratio: 0.6,
    first: { type: 'leaf', groupId: 'editor-group' },
    second: { type: 'leaf', groupId: 'browser-group' }
  }
}

describe('pane maximize', () => {
  it('shows only the focused group and restores the same split tree on toggle', () => {
    togglePaneMaximize('wt', 'editor-group', layout)
    expect(
      layoutWhileMaximized(
        { worktreeId: 'wt', groupId: 'editor-group' },
        'wt',
        'editor-group',
        layout
      )
    ).toEqual({
      type: 'leaf',
      groupId: 'editor-group'
    })

    togglePaneMaximize('wt', 'editor-group', layout)
    expect(layoutWhileMaximized(null, 'wt', 'editor-group', layout)).toBe(layout)
  })

  it('restores the split when focus moves to another group', () => {
    togglePaneMaximize('wt', 'browser-group', layout)
    clearPaneMaximize()
    expect(
      layoutWhileMaximized(
        { worktreeId: 'wt', groupId: 'browser-group' },
        'wt',
        'terminal-group',
        layout
      )
    ).toBe(layout)
  })
})
