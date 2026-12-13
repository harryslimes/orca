import { applyTerminalZoomDirection } from './terminal-zoom-direction'

export function registerZoomIpcBridge(unsubs: (() => void)[]): void {
  unsubs.push(window.api.ui.onTerminalZoom(applyTerminalZoomDirection))

  // Why: re-parse main-process agent status here so the renderer applies the same normalization regardless of hook vs OSC source.
}
