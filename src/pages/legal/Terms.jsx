import { Link } from 'react-router-dom'
import { POLICY } from '../../config/policy.js'
import { shown, useSettings } from '../../settings/SettingsContext.jsx'
import LegalPage from './LegalPage.jsx'

export default function Terms() {
  const s = useSettings()
  const businessName = shown(s.businessName, 'Business name')
  const businessAddress = shown(s.businessAddress, 'Registered business address')
  const supportEmail = shown(s.supportEmail, 'Support email')
  return (
    <LegalPage title="Terms of use">
      <p>
        These terms are between you and {businessName} (&quot;we&quot;). By paying for or using the service you agree to
        them. Please read them with our <Link to="/privacy">privacy policy</Link> and <Link to="/refunds">refund policy</Link>.
      </p>

      <h2>What we offer</h2>
      <ul>
        <li><strong>ATS report:</strong> an analysis of your resume against one job description.</li>
        <li><strong>ATS report and improved resume:</strong> the report, plus a rewritten version of your resume as PDF and Word files.</li>
        <li><strong>Human-assisted career service:</strong> our team reviews your resume, shortlists jobs for you, and applies to the jobs you approve.</li>
      </ul>

      <h2>What the scores mean</h2>
      <p>
        The scores are our own assessment of how well your resume fits the job description you gave us. They are not the score
        of any employer, job portal or applicant tracking system, and they are not a prediction of whether you will be
        shortlisted, interviewed or hired.
      </p>

      <h2>No promise of a job</h2>
      <p>
        We do not guarantee any job, interview, shortlist or salary, with any plan. Hiring decisions belong to employers.
        Even when we apply for you, the result is up to the employer.
      </p>

      <h2>Your responsibilities</h2>
      <ul>
        <li>Give us true and complete information, and only your own resume, or one you have permission to use.</li>
        <li>Check the report and the improved resume against your real experience before you use them. AI can make mistakes. Never claim skills, jobs or results that are not yours.</li>
        <li>Do not misuse the service: no unlawful content, no attempts to break or overload it, and no automated scraping.</li>
        <li>Keep your report link private. Anyone who has the link can read the report.</li>
      </ul>

      <h2>Your content</h2>
      <p>
        Your resume and details stay yours. You allow us to process them, including by sending them to our AI service provider,
        only to provide the service you paid for, as described in our privacy policy.
      </p>

      <h2>Prices and payment</h2>
      <p>
        Prices are in Indian rupees, as shown when you pay. Payment is made through Razorpay. We start your service once the
        payment is confirmed by our server. If a payment is taken but your service does not start, contact us and we will put
        it right or refund you.
      </p>

      <h2>The career service (Plan 3)</h2>
      <ul>
        <li>You sign in with Google and give us your details before you pay. Your account is created after your payment is confirmed.</li>
        <li>A team member contacts you using the phone number and email you gave. Please keep them up to date and reply to us, because we cannot help if we cannot reach you.</li>
        <li>We show you each shortlisted job in your account. We apply only to jobs you approve. You can change your mind on a job until we have applied to it.</li>
        <li>When we apply, we share your resume and details with that employer for that job.</li>
        <li>You can ask us to delete your account and data at any time from your account page.</li>
      </ul>

      <h2>Our limits</h2>
      <p>
        We provide the service with reasonable care and skill, but we cannot promise that it will be error-free or always
        available. To the extent the law allows, we are not responsible for losses that come from decisions you make using the
        report, from employers&apos; decisions, or from events outside our control. Our total responsibility to you for any
        claim about a plan is limited to the amount you paid for that plan. Nothing here limits rights you have under law that
        cannot be limited.
      </p>

      <h2>Changes and ending</h2>
      <p>
        We may change the service or these terms. Changes apply from the date shown above and do not affect what you have
        already paid for. We may stop a person from using the service if they break these terms.
      </p>

      <h2>Law and disputes</h2>
      <p>
        These terms follow the laws of India. Courts in {shown(s.governingCity, 'City')} can hear disputes, without limiting any right you
        have as a consumer to go to a court or forum that has authority over your case. Please write to us first at{' '}
        {supportEmail} so we can try to fix the problem.
      </p>

      <h2>Contact</h2>
      <p>
        {businessName}, {businessAddress}. Email {supportEmail}.
      </p>
    </LegalPage>
  )
}
