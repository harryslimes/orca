import { useEffect, useMemo } from 'react'
import { useAppStore } from '@/store/index'
import type { HostSectionRow } from '../../../../../../shared/sidebar-list/hosts/host-section-rows'

/** Runnable collapse-all and expand-all for server groups: the list folds each host section it draws. */
export const SERVER_GROUPS_COLLAPSE_REQUEST_EVENT = 'orca:server-groups-collapse-request'

export function useServerGroupsCollapseRequest(sectionRows: readonly HostSectionRow[]): void {
  const serverGroupKeys = useMemo(
    () => sectionRows.flatMap((row) => (row.type === 'host-header' ? [row.key] : [])),
    [sectionRows]
  )
  useEffect(() => {
    const onRequest = (event: Event): void => {
      if (!(event instanceof CustomEvent) || typeof event.detail?.collapsed !== 'boolean') {
        return
      }
      const { collapsedGroups, setCollapsedGroups } = useAppStore.getState()
      const next = new Set(collapsedGroups)
      for (const key of serverGroupKeys) {
        if (event.detail.collapsed) {
          next.add(key)
        } else {
          next.delete(key)
        }
      }
      setCollapsedGroups(next)
    }
    window.addEventListener(SERVER_GROUPS_COLLAPSE_REQUEST_EVENT, onRequest)
    return () => window.removeEventListener(SERVER_GROUPS_COLLAPSE_REQUEST_EVENT, onRequest)
  }, [serverGroupKeys])
}
