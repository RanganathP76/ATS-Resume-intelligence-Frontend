import { Link } from 'react-router-dom'
import { useSettings } from '../settings/SettingsContext.jsx'
import './Footer.css'

export default function Footer() {
  const { brandName, businessName, supportEmail, supportPhone, supportHours } = useSettings()
  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div>
          <p className="footer__name">{brandName}</p>
          <p className="footer__text">
            Scores are our own assessment of how well a resume fits a job description or a role. They are not an
            employer&apos;s ATS score, and we cannot promise a job or an interview.
          </p>
          {(supportEmail || supportPhone) && (
            <p className="footer__text">
              {supportEmail && <a href={`mailto:${supportEmail}`}>{supportEmail}</a>}
              {supportEmail && supportPhone && <br />}
              {supportPhone && <a href={`tel:${supportPhone.replace(/[^\d+]/g, '')}`}>{supportPhone}</a>}
              {supportHours && (
                <>
                  <br />
                  {supportHours}
                </>
              )}
            </p>
          )}
        </div>
        <nav className="footer__links" aria-label="Information">
          <Link to="/pricing">Pricing</Link>
          <Link to="/about">About us</Link>
          <Link to="/contact">Contact us</Link>
          <Link to="/delivery">Delivery policy</Link>
          <Link to="/privacy">Privacy policy</Link>
          <Link to="/terms">Terms of use</Link>
          <Link to="/refunds">Refund policy</Link>
          <Link to="/account">Career service sign-in</Link>
        </nav>
      </div>
      <div className="container footer__base">
        <p>Payments are processed by Razorpay.</p>
        <p>
          &copy; {new Date().getFullYear()} {businessName || brandName}
        </p>
      </div>
    </footer>
  )
}
