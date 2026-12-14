import { useEffect, useRef, useState } from 'react'
import './GoogleSignIn.css'

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || ''
const SCRIPT_URL = 'https://accounts.google.com/gsi/client'
let loading = null

const loadGoogle = () => {
  if (window.google?.accounts?.id) return Promise.resolve()
  if (!loading) {
    loading = new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = SCRIPT_URL
      script.async = true
      script.onload = resolve
      script.onerror = () => {
        loading = null
        reject(new Error('Google sign-in could not load. Check your connection and try again.'))
      }
      document.body.appendChild(script)
    })
  }
  return loading
}

// TEMPORARY, for building and testing only. It is shown when no Google Client ID is set and never in
// a production build. The server also refuses these tokens in production. Delete this function
// (and its CSS) when real Google sign-in is switched on.
function TestSignIn({ onToken }) {
  const [name, setName] = useState('Test Customer')
  const [email, setEmail] = useState('test.customer@example.com')
  const submit = (event) => {
    event.preventDefault()
    const clean = email.trim().toLowerCase()
    onToken(`mock-google|mock-${clean}|${clean}|${name.trim()}`)
  }
  return (
    <form className="gsi-test" onSubmit={submit}>
      <p className="gsi-test__tag">Test sign-in. This replaces Google while the site is being built.</p>
      <label>
        Name
        <input value={name} onChange={(event) => setName(event.target.value)} required />
      </label>
      <label>
        Email
        <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
      </label>
      <button type="submit" className="button button--quiet button--md">
        Continue with test sign-in
      </button>
    </form>
  )
}

// The real "Sign in with Google" button. It gives back an ID token, which the server checks.
export default function GoogleSignIn({ onToken }) {
  const holder = useRef(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!CLIENT_ID) return undefined
    let cancelled = false
    loadGoogle()
      .then(() => {
        if (cancelled || !holder.current) return
        window.google.accounts.id.initialize({
          client_id: CLIENT_ID,
          callback: (response) => onToken(response.credential),
        })
        window.google.accounts.id.renderButton(holder.current, { theme: 'outline', size: 'large', text: 'continue_with', width: 280 })
      })
      .catch((failure) => !cancelled && setError(failure.message))
    return () => {
      cancelled = true
    }
  }, [onToken])

  if (!CLIENT_ID) {
    if (import.meta.env.PROD) return <p role="alert">Sign-in is not set up yet. Please try again later.</p>
    return <TestSignIn onToken={onToken} />
  }
  return (
    <div>
      <div ref={holder} />
      {error && <p className="field__error" role="alert">{error}</p>}
    </div>
  )
}
