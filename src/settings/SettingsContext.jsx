import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import api, { setSupportEmail } from '../api/client.js'

// What the site shows until the server answers, or if it cannot be reached. The real values are edited
// by the super admin under "Site settings" in the admin panel.
const FALLBACK = {
  brandName: 'ATS Resume Intelligence',
  businessName: '',
  aboutText: '',
  supportEmail: import.meta.env.VITE_SUPPORT_EMAIL || '',
  supportPhone: '',
  whatsappNumber: '',
  supportHours: '',
  businessAddress: '',
  governingCity: '',
  gstin: '',
  grievanceName: '',
  grievanceEmail: '',
  refundRequestDays: 7,
  refundProcessingDays: '5 to 7 working days',
  premiumContactWithinWorkingDays: 3,
  legalReviewed: false,
  legalUpdatedOn: '',
}

const SettingsContext = createContext({ ...FALLBACK, loaded: false })

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState({ ...FALLBACK, loaded: false })

  useEffect(() => {
    let cancelled = false
    api
      .get('/api/public/settings')
      .then(({ data }) => {
        if (cancelled) return
        setSettings({ ...FALLBACK, ...data.data, loaded: true })
      })
      .catch(() => !cancelled && setSettings((current) => ({ ...current, loaded: true })))
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    setSupportEmail(settings.supportEmail)
  }, [settings.supportEmail])

  const value = useMemo(() => settings, [settings])
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useSettings = () => useContext(SettingsContext)

// A value that has not been filled in shows as a visible [placeholder], so a gap is noticed before launch.
// eslint-disable-next-line react-refresh/only-export-components
export const shown = (value, placeholder) => (String(value || '').trim() ? value : `[${placeholder}]`)
