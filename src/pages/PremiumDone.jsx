import { CheckCircle2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { getSessionStatus } from '../api/checkout.js'
import Button from '../components/Button.jsx'
import useDocumentTitle from '../lib/useDocumentTitle.js'
import { CHECKOUT_PASS, passStore } from '../lib/session.js'
import './Premium.css'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export default function PremiumDone() {
  const { sessionId } = useParams()
  useDocumentTitle('Payment received')
  const [status, setStatus] = useState(null)
  const [problem, setProblem] = useState(null)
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
        // The sign-in pass is only needed until the payment is done.
        if (next.premium?.accountCreated) {
          passStore.clear(CHECKOUT_PASS)
          return
        }
        if (next.paymentStatus === 'FAILED') return
      } catch (error) {
        if (stopped) return
        if (error.status === 404) {
          setProblem('We could not find this checkout. It may have expired.')
          return
        }
        setProblem(error.message)
      }
      if (Date.now() - started.current > 5 * 60 * 1000) return
      timer = setTimeout(tick, 2000)
    }
    tick()
    return () => {
      stopped = true
      clearTimeout(timer)
    }
  }, [sessionId])

  const ready = status?.premium?.accountCreated
  const failed = status?.paymentStatus === 'FAILED'

  return (
    <section className="section">
      <div className="container">
        <div className="done__box">
          {problem && !status && (
            <>
              <h1>We could not check your order</h1>
              <p role="alert">{problem}</p>
            </>
          )}
          {failed && (
            <>
              <h1>The payment did not go through</h1>
              <p role="alert">You were not charged for the service. You can try again from the plan page.</p>
              <Button to="/start/plan-3" variant="quiet">Try again</Button>
            </>
          )}
          {!failed && !(problem && !status) && (
            <>
              {ready ? <CheckCircle2 aria-hidden="true" size={40} className="done__tick" /> : null}
              <h1>{ready ? 'Payment received. You are in.' : 'Confirming your payment…'}</h1>
              <p aria-live="polite">
                {ready
                  ? 'Your account is ready and your details have reached our team.'
                  : 'Please keep this page open for a moment while we set up your account.'}
              </p>
              {status?.orderReference && <p className="muted">Order number: {status.orderReference}</p>}
              {ready && (
                <>
                  <h2>What happens next</h2>
                  <ol className="done__next">
                    <li>A team member contacts you on the phone number and email you gave.</li>
                    <li>They review your resume with you and agree the kind of roles you want.</li>
                    <li>They shortlist roles and show them to you here. We apply only to the ones you approve.</li>
                  </ol>
                  <p className="muted">We cannot guarantee a job or an interview.</p>
                  <Button to="/account" variant="primary">Go to my account</Button>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  )
}
