import { Badge } from '@/components/ui/badge'

/** The dev-build marker, in the status bar's flow where no window control or titlebar tab sits. */
export function DevBadgeMount(): React.JSX.Element | null {
  const text = window.api?.ui?.devBadge
  if (!text) {
    return null
  }
  return (
    <div data-dev-badge="" className="pointer-events-none flex shrink-0 items-center">
      <Badge variant="destructive">{text}</Badge>
    </div>
  )
}
