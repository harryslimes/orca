import { describe, expect, it } from 'vitest'
import type { TabGroupLayoutNode } from '../../../../../shared/workspace-layout/tab-groups/tab-types'
import { layoutWhileMaximized, togglePaneMaximize } from './pane-maximize'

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
    expect(togglePaneMaximize('wt', 'editor-group', layout)).toBe(true)
    expect(layoutWhileMaximized('wt', 'editor-group', layout)).toEqual({
      type: 'leaf',
      groupId: 'editor-group'
    })

    expect(togglePaneMaximize('wt', 'editor-group', layout)).toBe(true)
    expect(layoutWhileMaximized('wt', 'editor-group', layout)).toBe(layout)
  })

  it('restores the split when focus moves to another group', () => {
    togglePaneMaximize('wt', 'browser-group', layout)

    expect(layoutWhileMaximized('wt', 'terminal-group', layout)).toBe(layout)
    expect(layoutWhileMaximized('wt', 'browser-group', layout)).toBe(layout)
  })
})
