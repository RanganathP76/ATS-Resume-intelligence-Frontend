import { Link } from 'react-router-dom'
import { BRAND } from '../config/brand.js'
import './Footer.css'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div>
          <p className="footer__name">{BRAND.name}</p>
          <p className="footer__text">
            Scores are our own assessment of how well a resume fits a job description. They are not an
            employer&apos;s ATS score, and we cannot promise a job or an interview.
          </p>
        </div>
        <nav className="footer__links" aria-label="Legal">
          <Link to="/privacy">Privacy policy</Link>
          <Link to="/terms">Terms of use</Link>
          <Link to="/refunds">Refund policy</Link>
          <Link to="/account">Career service sign-in</Link>
          {BRAND.supportEmail && <a href={`mailto:${BRAND.supportEmail}`}>{BRAND.supportEmail}</a>}
        </nav>
      </div>
      <div className="container footer__base">
        <p>Payments are processed by Razorpay.</p>
        <p>&copy; {new Date().getFullYear()} {BRAND.name}</p>
      </div>
    </footer>
  )
}
