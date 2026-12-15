import { FileText, UploadCloud, X } from 'lucide-react'
import { useCallback, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { startPayment } from '../api/checkout.js'
import { reportPaymentFailure, simulateTestPayment, verifyPayment } from '../api/payments.js'
import { createPremiumSession, googleSignIn } from '../api/premium.js'
import Button from '../components/Button.jsx'
import GoogleSignIn from '../components/GoogleSignIn.jsx'
import { formatRupees } from '../lib/format.js'
import { openRazorpay } from '../lib/razorpay.js'
import { useSettings } from '../settings/SettingsContext.jsx'
import { checkResumeFile, formatSize } from '../lib/resumeFile.js'
import { CHECKOUT_PASS, passStore } from '../lib/session.js'
import './Start.css'
import './Premium.css'

const emptyForm = {
  name: '',
  phone: '',
  qualification: '',
  experience: '',
  skills: '',
  targetRole: '',
  expectedSalary: '',
  preferredLocation: '',
  otherPreferences: '',
  termsAccepted: false,
  modelTrainingConsent: false,
}

export default function PremiumStart({ plan }) {
  const navigate = useNavigate()
  const { brandName } = useSettings()
  const fileInput = useRef(null)
  const [pass, setPass] = useState(() => passStore.read(CHECKOUT_PASS))
  const [form, setForm] = useState(() => ({ ...emptyForm, name: passStore.read(CHECKOUT_PASS)?.profile?.name || '' }))
  const [file, setFile] = useState(null)
  const [errors, setErrors] = useState({})
  const [phase, setPhase] = useState('idle') // idle | signing | saving | paying | confirming
  const [message, setMessage] = useState(null)
  const [sessionId, setSessionId] = useState(null)
  const busy = phase !== 'idle'

  const onToken = useCallback(async (idToken) => {
    setMessage(null)
    setPhase('signing')
    try {
      const result = await googleSignIn(idToken)
      const next = { authToken: result.authToken, profile: result.profile, expiresAt: Date.now() + (result.expiresInMinutes - 1) * 60 * 1000 }
      passStore.write(CHECKOUT_PASS, next)
      setPass(next)
      setForm((current) => ({ ...current, name: current.name || result.profile.name || '' }))
    } catch (error) {
      setMessage({ tone: 'error', text: error.message })
    } finally {
      setPhase('idle')
    }
  }, [])

  const signOut = () => {
    passStore.clear(CHECKOUT_PASS)
    setPass(null)
    setSessionId(null)
  }

  const set = (name) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
  }

  const pickFile = (candidate) => {
    const problem = checkResumeFile(candidate)
    setErrors((current) => ({ ...current, file: problem || undefined }))
    setSessionId(null)
    setFile(problem ? null : candidate)
  }

  const validate = () => {
    const next = {}
    const fileProblem = checkResumeFile(file)
    if (fileProblem) next.file = fileProblem
    if (form.name.trim().length < 2) next.name = 'Enter your full name.'
    if (!/^[0-9+\-\s]{7,20}$/.test(form.phone.trim())) next.phone = 'Enter a valid phone number.'
    if (form.qualification.trim().length < 2) next.qualification = 'Enter your qualification.'
    if (!form.experience.trim()) next.experience = 'Describe your experience in a few words.'
    if (!form.skills.split(/[,\n]/).some((skill) => skill.trim())) next.skills = 'List at least one skill, separated by commas.'
    if (form.targetRole.trim().length < 2) next.targetRole = 'Enter the role you want.'
    if (!form.termsAccepted) next.termsAccepted = 'Please accept the terms to continue.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const buildBody = () => {
    const body = new FormData()
    body.append('resume', file)
    for (const key of ['name', 'phone', 'qualification', 'experience', 'skills', 'targetRole', 'expectedSalary', 'preferredLocation', 'otherPreferences']) {
      if (form[key].trim()) body.append(key, form[key].trim())
    }
    body.append('termsAccepted', 'true')
    body.append('modelTrainingConsent', String(form.modelTrainingConsent))
    return body
  }

  const pay = async (id) => {
    setPhase('paying')
    const order = await startPayment(id, pass.authToken)
    let fields
    if (order.gateway === 'mock') {
      fields = await simulateTestPayment(order.razorpayOrderId, true)
    } else {
      try {
        fields = await openRazorpay({ pay: order, email: pass.profile?.email, planName: order.planName, brandName })
      } catch (error) {
        if (error.failure?.razorpay_payment_id) await reportPaymentFailure(error.failure).catch(() => {})
        throw error
      }
    }
    setPhase('confirming')
    const result = await verifyPayment(fields)
    if (result.status === 'FAILED') throw new Error('The payment could not be confirmed. Please try again.')
    navigate(`/premium/done/${id}`)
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
        const session = await createPremiumSession(buildBody(), pass.authToken)
        id = session.sessionId
        setSessionId(id)
      }
      await pay(id)
    } catch (error) {
      setPhase('idle')
      if (error.status === 401) {
        signOut()
        setMessage({ tone: 'error', text: 'Your sign-in expired. Please sign in again. Your answers are still here.' })
        return
      }
      setMessage({
        tone: error.dismissed ? 'info' : 'error',
        text: error.dismissed ? 'The payment window was closed. Press the button to try again.' : error.message,
        requestId: error.requestId,
      })
    }
  }

  const buttonText = {
    idle: `Pay ${formatRupees(plan.pricePaise)} and start`,
    signing: 'Signing in…',
    saving: 'Saving your details…',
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
            {plan.note} Unlike the instant reports, this service keeps your details and resume so our team can work for you.
            You can ask us to delete them at any time from your account page.
          </p>
        </div>

        {!pass ? (
          <div className="form-sheet">
            <h2 className="premium__step">First, sign in with Google</h2>
            <p className="muted">
              We use Google only to confirm who you are and to give you a way back to your jobs later. No account is created until
              your payment is confirmed.
            </p>
            <GoogleSignIn onToken={onToken} />
            {phase === 'signing' && <p role="status">Checking your sign-in…</p>}
            {message && (
              <div className={`notice notice--${message.tone}`} role="alert">
                {message.text}
              </div>
            )}
          </div>
        ) : (
          <form className="form-sheet" onSubmit={submit} noValidate>
            <p className="premium__who">
              Signed in as <strong>{pass.profile?.email}</strong>{' '}
              <button type="button" className="link-button" onClick={signOut} disabled={busy}>
                Use another account
              </button>
            </p>

            <div className="field">
              <label className="field__label" htmlFor="name">Full name</label>
              <input id="name" value={form.name} onChange={set('name')} autoComplete="name" />
              {errors.name && <p className="field__error">{errors.name}</p>}
            </div>

            <div className="field">
              <label className="field__label" htmlFor="phone">Phone number</label>
              <input id="phone" type="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" aria-describedby="phone-help" />
              <p className="field__help" id="phone-help">We call or message you on this number, so please give one that is on WhatsApp if you can.</p>
              {errors.phone && <p className="field__error">{errors.phone}</p>}
            </div>

            <div className="field">
              <span className="field__label" id="file-label">Your resume</span>
              <div className={`drop${errors.file ? ' drop--error' : ''}`}>
                <input
                  ref={fileInput}
                  className="visually-hidden"
                  type="file"
                  aria-labelledby="file-label"
                  accept=".pdf,.docx,.txt,.jpg,.jpeg,.png"
                  onChange={(event) => event.target.files[0] && pickFile(event.target.files[0])}
                />
                {file ? (
                  <div className="drop__file">
                    <FileText aria-hidden="true" size={22} />
                    <span>{file.name} <span className="muted">({formatSize(file.size)})</span></span>
                    <button type="button" className="icon-button" aria-label="Remove this file" onClick={() => pickFile(null)}>
                      <X aria-hidden="true" size={18} />
                    </button>
                  </div>
                ) : (
                  <button type="button" className="drop__pick" onClick={() => fileInput.current.click()}>
                    <UploadCloud aria-hidden="true" size={26} />
                    <span>Choose your resume file</span>
                  </button>
                )}
              </div>
              <p className="field__help">PDF, DOCX, TXT, JPG or PNG, up to 5 MB.</p>
              {errors.file && <p className="field__error">{errors.file}</p>}
            </div>

            <div className="field">
              <label className="field__label" htmlFor="targetRole">Role you want</label>
              <input id="targetRole" value={form.targetRole} onChange={set('targetRole')} />
              {errors.targetRole && <p className="field__error">{errors.targetRole}</p>}
            </div>

            <div className="field">
              <label className="field__label" htmlFor="qualification">Highest qualification</label>
              <input id="qualification" value={form.qualification} onChange={set('qualification')} />
              {errors.qualification && <p className="field__error">{errors.qualification}</p>}
            </div>

            <div className="field">
              <label className="field__label" htmlFor="experience">Experience</label>
              <input id="experience" value={form.experience} onChange={set('experience')} aria-describedby="exp-help" />
              <p className="field__help" id="exp-help">For example: fresher, or 3 years in sales.</p>
              {errors.experience && <p className="field__error">{errors.experience}</p>}
            </div>

            <div className="field">
              <label className="field__label" htmlFor="skills">Skills</label>
              <textarea id="skills" rows={3} value={form.skills} onChange={set('skills')} aria-describedby="skills-help" />
              <p className="field__help" id="skills-help">Separate them with commas.</p>
              {errors.skills && <p className="field__error">{errors.skills}</p>}
            </div>

            <div className="field">
              <label className="field__label" htmlFor="expectedSalary">Expected salary <span className="muted">(optional)</span></label>
              <input id="expectedSalary" value={form.expectedSalary} onChange={set('expectedSalary')} />
            </div>

            <div className="field">
              <label className="field__label" htmlFor="preferredLocation">Preferred location <span className="muted">(optional)</span></label>
              <input id="preferredLocation" value={form.preferredLocation} onChange={set('preferredLocation')} />
            </div>

            <div className="field">
              <label className="field__label" htmlFor="otherPreferences">Anything else we should know <span className="muted">(optional)</span></label>
              <textarea id="otherPreferences" rows={3} value={form.otherPreferences} onChange={set('otherPreferences')} />
            </div>

            <label className="check">
              <input type="checkbox" checked={form.termsAccepted} onChange={set('termsAccepted')} />
              <span>I accept the terms and the refund policy, and I understand that no job or interview is guaranteed.</span>
            </label>
            {errors.termsAccepted && <p className="field__error">{errors.termsAccepted}</p>}

            <label className="check">
              <input type="checkbox" checked={form.modelTrainingConsent} onChange={set('modelTrainingConsent')} />
              <span>Optional: you may use my details, with my name and contact removed, to improve your tools.</span>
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
            <p className="field__help">The payment is handled by Razorpay. We never see your card details.</p>
          </form>
        )}
      </div>
    </section>
  )
}
