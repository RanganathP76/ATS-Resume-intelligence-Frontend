import { Link } from 'react-router-dom'
import { POLICY } from '../../config/policy.js'
import { useSettings } from '../../settings/SettingsContext.jsx'
import LegalPage from './LegalPage.jsx'

export default function Delivery() {
  const s = useSettings()
  return (
    <LegalPage title="Delivery policy">
      <p>Everything we sell is digital. We do not ship anything, so there are no delivery charges and no courier.</p>
      <h2>ATS report, and report with improved resume</h2>
      <ul>
        <li>Your report is made after your payment is confirmed, usually in about a minute.</li>
        <li>You see it on the website straight away, at a private link. Keep that link: anyone who has it can open your report.</li>
        <li>You can download the report as a PDF. With the improved resume plan you can also download the resume as PDF and Word.</li>
        <li>
          Your report and improved resume stay available for {POLICY.reportKeptDays} days, then they are deleted.
        </li>
      </ul>
      <h2>Career service</h2>
      <ul>
        <li>After your payment is confirmed, our team contacts you within {s.premiumContactWithinWorkingDays} working days.</li>
        <li>The service is delivered over time, as we shortlist jobs and you approve them. We cannot promise a result or a date.</li>
      </ul>
      <h2>If something goes wrong</h2>
      <p>
        If you paid but did not get your report, check your internet connection and reopen the same page. If it still does not
        appear, write to us from the <Link to="/contact">contact page</Link> with your order number.
      </p>
    </LegalPage>
  )
}
