import { POLICY } from '../../config/policy.js'
import { shown, useSettings } from '../../settings/SettingsContext.jsx'
import LegalPage from './LegalPage.jsx'

export default function Privacy() {
  const s = useSettings()
  const businessName = shown(s.businessName, 'Business name')
  const businessAddress = shown(s.businessAddress, 'Registered business address')
  const supportEmail = shown(s.supportEmail, 'Support email')
  return (
    <LegalPage title="Privacy policy">
      <p>
        This policy explains what {businessName} (&quot;we&quot;) does with your information when you use this
        website. We aim to collect only what we need, keep it only as long as we need it, and tell you plainly what happens to
        it.
      </p>

      <h2>Who we are</h2>
      <p>
        {businessName}, {businessAddress}. You can write to us at {supportEmail}.
      </p>

      <h2>What we collect</h2>
      <p>
        <strong>ATS report and improved resume (Plans 1 and 2).</strong> You do not need an account.
      </p>
      <ul>
        <li>Your resume file, and the job role, company, experience level and job description you enter.</li>
        <li>An email address, only if you choose to give one. We also record whether you agreed to receive tips and offers.</li>
        <li>Payment details are handled by Razorpay. We receive the payment and order identifiers and the result. We never see your card or bank details.</li>
      </ul>
      <p>
        <strong>Career service (Plan 3).</strong> You sign in with Google, and then you give us more.
      </p>
      <ul>
        <li>From Google: your name, email address and Google account identifier. We do not receive your Google password.</li>
        <li>From you: phone number, qualification, experience, skills, the role you want, and optionally expected salary, preferred location and other wishes.</li>
        <li>Your resume file.</li>
        <li>Your agreement to our terms, and your choice on whether we may use your details, with your name and contact removed, to improve our tools.</li>
        <li>Notes our team writes about your case, such as when we contacted you, what was agreed, and the jobs we shortlisted for you.</li>
      </ul>
      <p>
        <strong>Technical records.</strong> Our servers keep short logs of requests, such as the time, the address requested
        and an error code. They do not contain the text of your resume. We also keep counts of how many people started and
        completed checkout. These counts contain no personal information.
      </p>

      <h2>What we use it for</h2>
      <ul>
        <li>To read your resume, compare it with the job description, and produce your report and improved resume.</li>
        <li>To take payment, confirm it, and deal with problems with an order.</li>
        <li>For Plan 3: to contact you, review your resume, find and shortlist jobs, and apply for the jobs you approve.</li>
        <li>To keep the service secure and to understand and fix faults.</li>
        <li>To send tips and offers, only if you agreed. You can say no at any time.</li>
      </ul>

      <h2>AI processing</h2>
      <p>
        To read your resume and write your report, we send your resume, as text or as an image of the pages, together with
        the job description to an artificial intelligence service provider. The provider processes it to give us the result.
        The provider&apos;s own terms and privacy policy also apply to that processing. The scores and suggestions are
        generated with the help of AI. AI can make mistakes, so please check every suggestion against your real experience.
        No decision about you is made by AI alone. You decide what to do with the report.
      </p>

      <h2>How long we keep it</h2>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>What</th>
              <th>How long</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Resume file you uploaded for Plan 1 or 2</td>
              <td>Held only until your report is made, then deleted. It is not kept with your report.</td>
            </tr>
            <tr>
              <td>Report, and improved resume for Plan 2</td>
              <td>{POLICY.reportKeptDays} days, then deleted automatically.</td>
            </tr>
            <tr>
              <td>Unfinished checkout details</td>
              <td>Up to {POLICY.checkoutKeptHours} hours, then deleted automatically.</td>
            </tr>
            <tr>
              <td>Order and payment records</td>
              <td>As long as the law requires us to keep accounting and tax records.</td>
            </tr>
            <tr>
              <td>Plan 3 account, resume, details and case notes</td>
              <td>Until you ask us to delete them (see &quot;Your choices&quot; below), or until we no longer need them to provide the service.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Who else sees it</h2>
      <ul>
        <li><strong>Razorpay</strong>, our payment provider, handles your payment.</li>
        <li><strong>Google</strong>, if you use Plan 3, confirms who you are when you sign in.</li>
        <li><strong>Our AI service provider</strong> processes your resume as described above.</li>
        <li><strong>Our hosting and database providers</strong> store the data on our behalf.</li>
        <li><strong>Our team</strong> can see Plan 3 details. For Plans 1 and 2, our team sees only order status and scores, not your resume or report.</li>
        <li>We apply to a job for you only after you have approved that job. Applying means sharing your resume and details with that employer.</li>
      </ul>
      <p>We do not sell your information. We share it with authorities only when the law requires.</p>

      <h2>Your report link</h2>
      <p>
        Plans 1 and 2 have no account. Your report opens from a private link. Anyone who has that link can read the report,
        so please do not share it. Keep it safe, because it is the only way back to your report.
      </p>

      <h2>Your choices</h2>
      <ul>
        <li>
          <strong>Plan 3:</strong> you can ask us to delete your account, resume and details from your account page. We will
          confirm once it is done. Records we must keep by law are kept for the required time only.
        </li>
        <li><strong>Plans 1 and 2:</strong> your report is deleted automatically after {POLICY.reportKeptDays} days. If you want it deleted sooner, write to us with your order number.</li>
        <li>You can ask us to show you what we hold about you, to correct it, or to stop sending you tips and offers.</li>
        <li>You can contact our grievance officer below if you are not happy with how we handled your information.</li>
      </ul>

      <h2>Security</h2>
      <p>
        We protect your information with encrypted connections, private storage, access limited to our team by sign-in, and
        checks on every payment. No system is perfectly secure. If something goes wrong that affects you, we will tell you
        and the authorities as the law requires.
      </p>

      <h2>Cookies and storage</h2>
      <p>
        We do not use advertising or tracking cookies. Our site keeps a short-lived sign-in pass in your browser&apos;s tab
        storage while you complete a Plan 3 checkout or use your account. It disappears when you close the tab. Razorpay and
        Google load their own pages and scripts when you pay or sign in, and they may set their own cookies.
      </p>

      <h2>Age</h2>
      <p>This service is for people aged 18 and over.</p>

      <h2>Changes to this policy</h2>
      <p>If we change this policy, we will update the date at the top. We will tell you about important changes.</p>

      <h2>Grievance officer</h2>
      <p>
        Name: {shown(s.grievanceName, 'Grievance officer name')}
        <br />
        Email: {supportEmail}
        <br />
        Address: {businessAddress}
      </p>
    </LegalPage>
  )
}
