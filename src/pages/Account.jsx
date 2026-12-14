import { useCallback, useEffect, useState } from 'react'
import { customerLogin, decideJob, getMyCases, requestDeletion } from '../api/premium.js'
import Button from '../components/Button.jsx'
import GoogleSignIn from '../components/GoogleSignIn.jsx'
import { CUSTOMER_PASS, passStore } from '../lib/session.js'
import useDocumentTitle from '../lib/useDocumentTitle.js'
import './Start.css'
import './Premium.css'

const sentence = (value) => {
  const text = String(value || '').toLowerCase().replace(/_/g, ' ')
  return text.charAt(0).toUpperCase() + text.slice(1)
}

const SERVICE_TEXT = {
  NEW: 'We have your details',
  CONTACTED: 'We have contacted you',
  RESUME_REVIEW: 'Reviewing your resume',
  JOB_RESEARCH: 'Looking for roles',
  AWAITING_CUSTOMER_APPROVAL: 'Waiting for your decision on jobs',
  APPLYING: 'Applying to your approved jobs',
  ON_HOLD: 'On hold',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
}

function Job({ job, closed, busy, onDecide }) {
  const locked = job.applicationStatus !== 'NOT_APPLIED' || closed
  const tone = job.customerApprovalStatus === 'APPROVED' ? 'approved' : job.customerApprovalStatus === 'REJECTED' ? 'rejected' : ''
  return (
    <li className={`job ${tone ? `job--${tone}` : ''}`}>
      <p className="job__title">
        {job.jobTitle} <span className="muted">at {job.company}</span>
      </p>
      {job.location && <p className="muted">{job.location}</p>}
      {job.jobUrl && (
        <p>
          <a href={job.jobUrl} target="_blank" rel="noopener noreferrer">View the job posting</a>
        </p>
      )}
      <p>
        Your decision: <strong>{sentence(job.customerApprovalStatus)}</strong>
        {job.applicationStatus !== 'NOT_APPLIED' && <> · Application: <strong>{sentence(job.applicationStatus)}</strong></>}
      </p>
      {locked ? (
        <p className="muted">
          {job.applicationStatus !== 'NOT_APPLIED'
            ? 'We have already applied to this job, so the decision can no longer change.'
            : 'This case is closed.'}
        </p>
      ) : (
        <div className="job__actions">
          <Button variant={job.customerApprovalStatus === 'APPROVED' ? 'primary' : 'quiet'} size="sm" disabled={busy} onClick={() => onDecide(job.id, 'APPROVED')}>
            Approve, apply for me
          </Button>
          <Button variant={job.customerApprovalStatus === 'REJECTED' ? 'primary' : 'quiet'} size="sm" disabled={busy} onClick={() => onDecide(job.id, 'REJECTED')}>
            Reject
          </Button>
        </div>
      )}
    </li>
  )
}

export default function Account() {
  useDocumentTitle('Your account')
  const [pass, setPass] = useState(() => passStore.read(CUSTOMER_PASS))
  const [data, setData] = useState(null)
  const [message, setMessage] = useState(null)
  const [busy, setBusy] = useState(false)

  const signOut = useCallback((note) => {
    passStore.clear(CUSTOMER_PASS)
    setPass(null)
    setData(null)
    if (note) setMessage({ tone: 'info', text: note })
  }, [])

  const load = useCallback(
    async (token) => {
      try {
        setData(await getMyCases(token))
      } catch (error) {
        if (error.status === 401) signOut('Your session ended. Please sign in again.')
        else setMessage({ tone: 'error', text: error.message })
      }
    },
    [signOut],
  )

  useEffect(() => {
    if (pass) load(pass.token)
  }, [pass, load])

  const onToken = useCallback(async (idToken) => {
    setMessage(null)
    setBusy(true)
    try {
      const result = await customerLogin(idToken)
      const next = { token: result.token, customer: result.customer, expiresAt: Date.now() + (result.expiresInHours * 60 - 2) * 60 * 1000 }
      passStore.write(CUSTOMER_PASS, next)
      setPass(next)
    } catch (error) {
      setMessage({
        tone: 'error',
        text: error.status === 404 ? 'There is no career service account for this Google account.' : error.message,
      })
    } finally {
      setBusy(false)
    }
  }, [])

  const decide = async (jobId, decision) => {
    setBusy(true)
    setMessage(null)
    try {
      const job = await decideJob(pass.token, jobId, decision)
      setData((current) => ({
        ...current,
        cases: current.cases.map((c) => ({ ...c, jobs: c.jobs.map((j) => (j.id === job.id ? job : j)) })),
      }))
    } catch (error) {
      if (error.status === 401) signOut('Your session ended. Please sign in again.')
      else setMessage({ tone: 'error', text: error.message })
    } finally {
      setBusy(false)
    }
  }

  const askDeletion = async () => {
    if (!window.confirm('Ask us to delete your account, resume and details? Our team will confirm once it is done.')) return
    setBusy(true)
    try {
      const result = await requestDeletion(pass.token)
      setMessage({ tone: 'info', text: result.message })
      setData((current) => ({ ...current, customer: { ...current.customer, deletionRequested: true } }))
    } catch (error) {
      setMessage({ tone: 'error', text: error.message })
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="section">
      <div className="container account">
        <h1>Your career service</h1>

        {!pass && (
          <div className="form-sheet">
            <p className="muted">Sign in with the Google account you used when you signed up.</p>
            <GoogleSignIn onToken={onToken} />
          </div>
        )}

        {message && (
          <div className={`notice notice--${message.tone}`} role={message.tone === 'error' ? 'alert' : 'status'}>
            {message.text}
          </div>
        )}

        {pass && !data && !message && <p role="status">Loading your cases…</p>}

        {pass && data && (
          <>
            <div className="account__bar">
              <p>
                Signed in as <strong>{data.customer.name}</strong> ({data.customer.email})
              </p>
              <Button variant="quiet" size="sm" onClick={() => signOut()}>Sign out</Button>
            </div>

            {data.cases.length === 0 && <p>You have no active service yet.</p>}

            {data.cases.map((c) => (
              <article className="case" key={c.id}>
                <h2>{c.targetRole || 'Your job search'}</h2>
                <p>
                  <span className="case__status">{SERVICE_TEXT[c.serviceStatus] || sentence(c.serviceStatus)}</span>
                </p>
                {!c.contacted && <p className="muted">Our team will contact you soon on the phone number and email you gave.</p>}
                <h3>Jobs for you to approve</h3>
                {c.jobs.length === 0 ? (
                  <p className="muted">No jobs yet. We show them here as soon as the team shortlists them. We apply only after you approve.</p>
                ) : (
                  <ul className="jobs">
                    {c.jobs.map((job) => (
                      <Job key={job.id} job={job} busy={busy} closed={['COMPLETED', 'CANCELLED'].includes(c.serviceStatus)} onDecide={decide} />
                    ))}
                  </ul>
                )}
              </article>
            ))}

            <div className="case">
              <h3>Your data</h3>
              <p className="muted">You can ask us to delete your account, resume and details.</p>
              <Button variant="quiet" size="sm" disabled={busy || data.customer.deletionRequested} onClick={askDeletion}>
                {data.customer.deletionRequested ? 'Deletion requested' : 'Ask us to delete my data'}
              </Button>
            </div>
          </>
        )}
      </div>
    </section>
  )
}
