import type { BrowserWindow } from 'electron'
import {
  formatDevBadgeArgument,
  resolveDevBadgeText,
  withDevBadgeTitle
} from '../../../shared/dev-badge/dev-badge'

export function devBadgeWindowArguments(): string[] {
  const badge = resolveDevBadgeText(process.env)
  return badge ? [formatDevBadgeArgument(badge)] : []
}

/** Keeps the " [DEV]" suffix when the renderer's document title (Orca) replaces the window title. */
export function installDevBadgeWindowTitle(mainWindow: BrowserWindow): void {
  const badge = resolveDevBadgeText(process.env)
  if (!badge) {
    return
  }
  mainWindow.setTitle(withDevBadgeTitle(mainWindow.getTitle(), badge))
  mainWindow.webContents.on('page-title-updated', (event, title) => {
    event.preventDefault()
    mainWindow.setTitle(withDevBadgeTitle(title, badge))
  })
}
