import { useCallback, useEffect, useState } from 'react'
import { appStoreActions } from '@/store/actions'

// Why: mirror the section into the store so plugins can read which Settings page is shown.
export function useSettingsActiveSection(): [string, (sectionId: string) => void] {
  const [activeSectionId, setLocalActiveSectionId] = useState('general')
  const setActiveSectionId = useCallback((sectionId: string) => {
    setLocalActiveSectionId(sectionId)
    appStoreActions.setSettingsActiveSectionId(sectionId)
  }, [])
  useEffect(() => {
    appStoreActions.setSettingsActiveSectionId('general')
    return () => appStoreActions.setSettingsActiveSectionId(null)
  }, [])
  return [activeSectionId, setActiveSectionId]
}
