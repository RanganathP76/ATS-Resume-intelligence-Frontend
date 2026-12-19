import { FileText, UploadCloud, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { createSession, startPayment } from '../api/checkout.js'
import { reportPaymentFailure, simulateTestPayment, verifyPayment } from '../api/payments.js'
import Button from '../components/Button.jsx'
import { EXPERIENCE_LEVELS } from '../lib/experience.js'
import { formatRupees } from '../lib/format.js'
import { openRazorpay } from '../lib/razorpay.js'
import { useSettings } from '../settings/SettingsContext.jsx'
import { checkResumeFile, formatSize } from '../lib/resumeFile.js'
import useDocumentTitle from '../lib/useDocumentTitle.js'
import { planBySlug } from '../config/plans.js'
import { ROLE_SUGGESTIONS } from '../config/roles.js'
import NotFound from './NotFound.jsx'
import PremiumStart from './PremiumStart.jsx'
import './Start.css'

const MODES = [
  { value: 'JOB_DESCRIPTION', label: 'I have a job posting', hint: 'Paste the posting. We match your resume to it.' },
  { value: 'ROLE_ONLY', label: "I'm aiming for a role", hint: 'No posting yet. We use what employers usually expect.' },
]

const emptyForm = {
  analysisMode: 'JOB_DESCRIPTION',
  focusSkills: '',
  targetRole: '',
  targetCompany: '',
  experienceLevel: '',
  jobDescription: '',
  email: '',
  marketingConsent: false,
}

export default function Start() {
  const { plan: slug } = useParams()
  const plan = planBySlug(slug)
  useDocumentTitle(plan ? plan.name : 'Page not found')

  if (!plan) return <NotFound />
  if (plan.kind === 'assisted') return <PremiumStart plan={plan} />
  return <StartForm plan={plan} />
}

function StartForm({ plan }) {
  const navigate = useNavigate()
  const { brandName } = useSettings()
  const fileInput = useRef(null)
  const [form, setForm] = useState(emptyForm)
  const [file, setFile] = useState(null)
  const [errors, setErrors] = useState({})
  const [dragging, setDragging] = useState(false)
  const [phase, setPhase] = useState('idle') // idle | saving | paying | confirming
  const [message, setMessage] = useState(null)
  const [sessionId, setSessionId] = useState(null) // kept so a failed payment can be retried without uploading again

  const busy = phase !== 'idle'
  const roleMode = form.analysisMode === 'ROLE_ONLY'
  const set = (name) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
  }

  // Typed values are kept when switching, so nothing is lost by changing your mind.
  // A new mode means a new request, so any earlier saved session is dropped too.
  const chooseMode = (value) => {
    if (value === form.analysisMode) return
    setForm((current) => ({ ...current, analysisMode: value }))
    setErrors((current) => ({ ...current, jobDescription: undefined, focusSkills: undefined }))
    setSessionId(null)
  }

  const pickFile = (candidate) => {
    const problem = checkResumeFile(candidate)
    setErrors((current) => ({ ...current, file: problem || undefined }))
    // A new file means a new upload, so any earlier session is dropped.
    setSessionId(null)
    setFile(problem ? null : candidate)
  }

  const validate = () => {
    const next = {}
    const fileProblem = checkResumeFile(file)
    if (fileProblem) next.file = fileProblem
    if (form.targetRole.trim().length < 2) next.targetRole = 'Enter the job role you are applying for.'
    if (!form.experienceLevel) next.experienceLevel = 'Choose your experience level.'
    // The job description is only needed when the customer has a real posting.
    if (roleMode && form.focusSkills.length > 300) next.focusSkills = 'Keep this under 300 characters.'
    if (!roleMode && form.jobDescription.trim().length < 50) {
      next.jobDescription = 'Paste the full job description. It needs at least 50 characters.'
    }
    if (form.email.trim() && !/^\S+@\S+\.\S+$/.test(form.email.trim())) next.email = 'This email address looks incomplete.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const buildBody = () => {
    const body = new FormData()
    body.append('resume', file)
    body.append('plan', plan.code)
    body.append('analysisMode', form.analysisMode)
    body.append('targetRole', form.targetRole.trim())
    body.append('experienceLevel', form.experienceLevel)
    if (roleMode) {
      if (form.focusSkills.trim()) body.append('focusSkills', form.focusSkills.trim())
    } else {
      if (form.targetCompany.trim()) body.append('targetCompany', form.targetCompany.trim())
      body.append('jobDescription', form.jobDescription.trim())
    }
    if (form.email.trim()) body.append('email', form.email.trim())
    body.append('marketingConsent', String(form.marketingConsent))
    return body
  }

  // Opens the payment, then asks the server to confirm it. Only the server's answer counts.
  const pay = async (id) => {
    setPhase('paying')
    const order = await startPayment(id)
    let fields
    if (order.gateway === 'mock') {
      fields = await simulateTestPayment(order.razorpayOrderId, true)
    } else {
      try {
        fields = await openRazorpay({ pay: order, email: form.email.trim(), planName: order.planName, brandName })
      } catch (error) {
        if (error.failure?.razorpay_payment_id) {
          await reportPaymentFailure(error.failure).catch(() => {})
        }
        throw error
      }
    }
    setPhase('confirming')
    const result = await verifyPayment(fields)
    if (result.status === 'FAILED') throw new Error('The payment could not be confirmed. You were not charged for the report.')
    navigate(`/processing/${id}`)
  }

  const submit = async (event) => {
    event.preventDefault()
    if (busy) return
    setMessage(null)
    if (!validate()) {
      setMessage({ tone: 'error', text: 'Some details need fixing. They are marked below.' })
      return
    }
    try {
      let id = sessionId
      if (!id) {
        setPhase('saving')
        const session = await createSession(buildBody())
        id = session.sessionId
        setSessionId(id)
      }
      await pay(id)
    } catch (error) {
      setPhase('idle')
      setMessage({
        tone: error.dismissed ? 'info' : 'error',
        text: error.dismissed
          ? 'The payment window was closed. Your details are saved here. Press the button to try again.'
          : error.message,
        requestId: error.requestId,
      })
    }
  }

  const buttonText = {
    idle: `Pay ${formatRupees(plan.pricePaise)} and get my ${plan.code === 'PLAN_1' ? 'report' : 'report and resume'}`,
    saving: 'Checking your resume…',
    paying: 'Waiting for payment…',
    confirming: 'Confirming your payment…',
  }[phase]

  return (
    <section className="section start">
      <div className="container start__layout">
        <div className="start__intro">
          <h1>{plan.name}</h1>
          <p className="muted">{plan.summary}</p>
          <ul className="start__points">
            {plan.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
          <p className="start__privacy">
            Your resume is read once and then deleted from our server. The report stays available for 30 days at a private
            link. Scores are our own assessment, not an employer's ATS score.
          </p>
        </div>

        <form className="form-sheet" onSubmit={submit} noValidate>
          <div className="field">
            <span className="field__label" id="file-label">
              Your resume
            </span>
            <div
              className={`drop${dragging ? ' drop--over' : ''}${errors.file ? ' drop--error' : ''}`}
              onDragOver={(event) => {
                event.preventDefault()
                setDragging(true)
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => {
                event.preventDefault()
                setDragging(false)
                if (event.dataTransfer.files[0]) pickFile(event.dataTransfer.files[0])
              }}
            >
              <input
                ref={fileInput}
                className="visually-hidden"
                type="file"
                aria-labelledby="file-label"
                aria-describedby="file-help"
                accept=".pdf,.docx,.txt,.jpg,.jpeg,.png"
                onChange={(event) => event.target.files[0] && pickFile(event.target.files[0])}
              />
              {file ? (
                <div className="drop__file">
                  <FileText aria-hidden="true" size={22} />
                  <span>
                    {file.name} <span className="muted">({formatSize(file.size)})</span>
                  </span>
                  <button type="button" className="icon-button" aria-label="Remove this file" onClick={() => pickFile(null)}>
                    <X aria-hidden="true" size={18} />
                  </button>
                </div>
              ) : (
                <button type="button" className="drop__pick" onClick={() => fileInput.current.click()}>
                  <UploadCloud aria-hidden="true" size={26} />
                  <span>Drop your resume here, or choose a file</span>
                </button>
              )}
            </div>
            <p className="field__help" id="file-help">
              PDF, DOCX, TXT, JPG or PNG, up to 5 MB. Photos and scans are read too.
            </p>
            {errors.file && <p className="field__error">{errors.file}</p>}
          </div>

          <fieldset className="field modes">
            <legend className="field__label">What do you want to check your resume against?</legend>
            <div className="modes__row">
              {MODES.map((mode) => (
                <label key={mode.value} className={`mode${form.analysisMode === mode.value ? ' mode--on' : ''}`}>
                  <input
                    className="visually-hidden"
                    type="radio"
                    name="analysisMode"
                    value={mode.value}
                    checked={form.analysisMode === mode.value}
                    onChange={() => chooseMode(mode.value)}
                  />
                  <span className="mode__title">{mode.label}</span>
                  <span className="mode__hint">{mode.hint}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="field">
            <label className="field__label" htmlFor="targetRole">
              {roleMode ? 'Role you are aiming for' : 'Job role you are applying for'}
            </label>
            <input
              id="targetRole"
              value={form.targetRole}
              onChange={set('targetRole')}
              maxLength={150}
              autoComplete="off"
              list={roleMode ? 'role-suggestions' : undefined}
              placeholder={roleMode ? 'For example: Software Developer (SDE-1)' : undefined}
            />
            {roleMode && (
              <datalist id="role-suggestions">
                {ROLE_SUGGESTIONS.map((role) => (
                  <option key={role} value={role} />
                ))}
              </datalist>
            )}
            {errors.targetRole && <p className="field__error">{errors.targetRole}</p>}
          </div>

          {!roleMode && (
            <div className="field">
              <label className="field__label" htmlFor="targetCompany">
                Company <span className="muted">(optional)</span>
              </label>
              <input id="targetCompany" value={form.targetCompany} onChange={set('targetCompany')} maxLength={150} autoComplete="off" />
            </div>
          )}

          <div className="field">
            <label className="field__label" htmlFor="experienceLevel">
              Your experience
            </label>
            <select id="experienceLevel" value={form.experienceLevel} onChange={set('experienceLevel')}>
              <option value="">Choose one</option>
              {EXPERIENCE_LEVELS.map((level) => (
                <option key={level.value} value={level.value}>
                  {level.label}
                </option>
              ))}
            </select>
            {errors.experienceLevel && <p className="field__error">{errors.experienceLevel}</p>}
          </div>

          {roleMode ? (
            <div className="field">
              <label className="field__label" htmlFor="focusSkills">
                Skills you want to show <span className="muted">(optional)</span>
              </label>
              <input
                id="focusSkills"
                value={form.focusSkills}
                onChange={set('focusSkills')}
                maxLength={300}
                autoComplete="off"
                aria-describedby="focus-help"
              />
              <p className="field__help" id="focus-help">
                For example: MERN, Docker, SQL. We compare your resume with what employers usually expect for this role. This is
                not a real posting, so check your resume against the actual posting before you apply.
              </p>
              {errors.focusSkills && <p className="field__error">{errors.focusSkills}</p>}
            </div>
          ) : (
            <div className="field">
              <label className="field__label" htmlFor="jobDescription">
                Job description
              </label>
              <textarea
                id="jobDescription"
                rows={9}
                value={form.jobDescription}
                onChange={set('jobDescription')}
                maxLength={20000}
                aria-describedby="jd-help"
              />
              <p className="field__help" id="jd-help">
                Paste the whole posting. The more complete it is, the more accurate the match.
                {form.jobDescription.length > 0 && ` ${form.jobDescription.trim().length} characters.`}
              </p>
              {errors.jobDescription && <p className="field__error">{errors.jobDescription}</p>}
            </div>
          )}

          <div className="field">
            <label className="field__label" htmlFor="email">
              Email <span className="muted">(optional)</span>
            </label>
            <input id="email" type="email" value={form.email} onChange={set('email')} autoComplete="email" aria-describedby="email-help" />
            <p className="field__help" id="email-help">
              There is no account. Your report opens from a private link, so save that link when you see it. Giving an email
              lets us send it to you.
            </p>
            {errors.email && <p className="field__error">{errors.email}</p>}
          </div>

          <label className="check">
            <input type="checkbox" checked={form.marketingConsent} onChange={set('marketingConsent')} />
            <span>You may email me tips and offers. This is optional and does not affect my report.</span>
          </label>

          {message && (
            <div className={`notice notice--${message.tone}`} role={message.tone === 'error' ? 'alert' : 'status'}>
              {message.text}
              {message.requestId && <span className="notice__id"> Reference: {message.requestId}</span>}
            </div>
          )}

          <Button type="submit" variant="highlight" disabled={busy} aria-busy={busy}>
            {buttonText}
          </Button>
          <p className="field__help">
            By paying you accept our <Link to="/terms">terms</Link> and <Link to="/refunds">refund policy</Link>. The payment is
            handled by Razorpay. We never see your card details.
          </p>
        </form>
      </div>
    </section>
  )
}
