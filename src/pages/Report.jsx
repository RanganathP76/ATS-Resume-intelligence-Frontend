import { useEffect, useState } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import { getReport } from '../api/reports.js'
import Button from '../components/Button.jsx'
import ReportView from '../components/ReportView.jsx'
import useDocumentTitle from '../lib/useDocumentTitle.js'
import './Report.css'

const tokenFromHash = (hash) => new URLSearchParams(hash.replace(/^#/, '')).get('t') || ''

const messageFor = (error) => {
  if (error.status === 404) {
    return 'We could not open this report. The link may be incomplete or mistyped. Open it again from where you saved it.'
  }
  if (error.status === 410) return 'This report has passed its 30 days and was deleted.'
  return error.message
}

export default function Report() {
  const { reference } = useParams()
  const { hash } = useLocation()
  const token = tokenFromHash(hash)
  useDocumentTitle('Your ATS report')
  const [state, setState] = useState({ phase: token ? 'loading' : 'error', report: null, message: token ? null : 'This link is missing its access code, so we cannot open the report. Use the full link you saved.' })

  useEffect(() => {
    if (!token) return undefined
    let cancelled = false
    getReport(reference, token)
      .then((report) => !cancelled && setState({ phase: 'ready', report, message: null }))
      .catch((error) => !cancelled && setState({ phase: 'error', report: null, message: messageFor(error) }))
    return () => {
      cancelled = true
    }
  }, [reference, token])

  return (
    <section className="section">
      <div className="container">
        {state.phase === 'loading' && <p role="status">Opening your report…</p>}
        {state.phase === 'error' && (
          <div className="report-error">
            <h1>We could not open the report</h1>
            <p role="alert">{state.message}</p>
            <Button to="/" variant="quiet">
              Back to the home page
            </Button>
          </div>
        )}
        {state.phase === 'ready' && state.report.status !== 'COMPLETED' && (
          <div className="report-error">
            <h1>Your report is still being made</h1>
            <p role="status">Please wait a minute and reload this page.</p>
          </div>
        )}
        {state.phase === 'ready' && state.report.status === 'COMPLETED' && (
          <ReportView report={state.report} reference={reference} token={token} />
        )}
      </div>
    </section>
  )
}
