import useDocumentTitle from '../../lib/useDocumentTitle.js'
import { LEGAL } from '../../config/legal.js'
import './Legal.css'

// Shared frame for the three legal pages. It warns loudly until the pages have been reviewed.
export default function LegalPage({ title, children }) {
  useDocumentTitle(title)
  return (
    <section className="section">
      <div className="container legal">
        {!LEGAL.reviewed && (
          <p className="legal__draft" role="note">
            <strong>Draft, not yet reviewed.</strong> This page has not been checked by a lawyer. Do not take payments until
            it has been, and until the [bracketed details] are filled in.
          </p>
        )}
        <h1>{title}</h1>
        <p className="muted">Last updated {LEGAL.updated}</p>
        {children}
      </div>
    </section>
  )
}
