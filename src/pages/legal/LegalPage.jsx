import useDocumentTitle from '../../lib/useDocumentTitle.js'
import { useSettings } from '../../settings/SettingsContext.jsx'
import './Legal.css'

// Shared frame for the three legal pages. It warns loudly until the pages have been reviewed.
export default function LegalPage({ title, children }) {
  useDocumentTitle(title)
  const { legalReviewed, legalUpdatedOn } = useSettings()
  return (
    <section className="section">
      <div className="container legal">
        {!legalReviewed && (
          <p className="legal__draft" role="note">
            <strong>Draft, not yet reviewed.</strong> This page has not been checked by a lawyer. Do not take payments until
            it has been, and until the [bracketed details] are filled in.
          </p>
        )}
        <h1>{title}</h1>
        <p className="muted">Last updated {legalUpdatedOn || '[date]'}</p>
        {children}
      </div>
    </section>
  )
}
