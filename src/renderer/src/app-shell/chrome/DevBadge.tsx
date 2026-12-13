import { Badge } from '@/components/ui/badge'

export function DevBadgeMount(): React.JSX.Element | null {
  const text = window.api?.ui?.devBadge
  if (!text) {
    return null
  }
  return (
    <div
      data-dev-badge=""
      className="pointer-events-none fixed top-0 z-[60] flex h-(--app-header-height) items-center"
      style={{ right: 'calc(var(--window-controls-width) + 8px)' }}
    >
      <Badge variant="destructive">{text}</Badge>
    </div>
  )
}
