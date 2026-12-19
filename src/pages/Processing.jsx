import { AlertTriangle } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getSessionStatus } from '../api/checkout.js'
import Button from '../components/Button.jsx'
import useDocumentTitle from '../lib/useDocumentTitle.js'
import './Processing.css'

const POLL_MS = 2000
const GIVE_UP_MS = 10 * 60 * 1000
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const messageFor = (status) => {
  if (status.paymentStatus === 'FAILED' || status.checkoutStatus === 'PAYMENT_FAILED') {
    return 'Your payment did not go through, so no report was made. You were not charged for it.'
  }
  if (status.report?.status === 'FAILED') {
    return 'We could not finish your report. Your payment is safe and we are retrying. If this page does not change in a few minutes, write to us with your order number.'
  }
  return null
}

export default function Processing() {
  const { sessionId } = useParams()
  useDocumentTitle('Preparing your report')
  const navigate = useNavigate()
  const [status, setStatus] = useState(null)
  const [problem, setProblem] = useState(null)
  const [timedOut, setTimedOut] = useState(false)
  const started = useRef(Date.now())

  useEffect(() => {
    if (!UUID.test(sessionId)) {
      setProblem('This link is not valid.')
      return undefined
    }
    let stopped = false
    let timer

    const tick = async () => {
      try {
        const next = await getSessionStatus(sessionId)
        if (stopped) return
        setStatus(next)
        setProblem(null)
        const ready = next.report?.accessToken && next.report?.reportReference
        if (ready) {
          // The token goes in the part of the address after # so it is never sent to any server.
          navigate(`/report/${next.report.reportReference}#t=${next.report.accessToken}`, { replace: true })
          return
        }
        if (messageFor(next) && next.paymentStatus === 'FAILED') return
      } catch (error) {
        if (stopped) return
        if (error.status === 404) {
          setProblem('We could not find this checkout. It may have expired.')
          return
        }
        setProblem(error.message)
      }
      if (Date.now() - started.current > GIVE_UP_MS) {
        setTimedOut(true)
        return
      }
      timer = setTimeout(tick, POLL_MS)
    }

    tick()
    return () => {
      stopped = true
      clearTimeout(timer)
    }
  }, [sessionId, navigate])

  const warning = status ? messageFor(status) : null
  const stuck = problem && !status

  return (
    <section className="section processing">
      <div className="container processing__box">
        {stuck || timedOut ? (
          <>
            <AlertTriangle aria-hidden="true" size={40} className="processing__icon" />
            <h1>{timedOut ? 'This is taking longer than usual' : 'We could not check your order'}</h1>
            <p role="alert">
              {timedOut
                ? 'Your report is still being made. Keep your order number and check back in a few minutes.'
                : problem}
            </p>
            {status?.orderReference && <p className="processing__ref">Order number: {status.orderReference}</p>}
            <Button to="/" variant="quiet">
              Back to the home page
            </Button>
          </>
        ) : (
          <>
            <div className="processing__pen" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
            <h1>Reading your resume</h1>
            <p aria-live="polite">
              {warning ||
                'Your payment is confirmed. We are matching your resume against the job or role you chose. This usually takes under a minute. Please keep this page open.'}
            </p>
            {status?.orderReference && <p className="processing__ref">Order number: {status.orderReference}</p>}
            {problem && <p className="muted">Trying again… {problem}</p>}
          </>
        )}
      </div>
    </section>
  )
}
