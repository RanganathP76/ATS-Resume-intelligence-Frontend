import { useEffect } from 'react'
import { useSettings } from '../settings/SettingsContext.jsx'

export default function useDocumentTitle(title) {
  const { brandName } = useSettings()
  useEffect(() => {
    document.title = title ? `${title} | ${brandName}` : brandName
  }, [title, brandName])
}
