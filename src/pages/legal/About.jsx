import { shown, useSettings } from '../../settings/SettingsContext.jsx'
import LegalPage from './LegalPage.jsx'

const DEFAULT_ABOUT =
  'We help job seekers in India see how well a resume fits a job, and fix what holds it back. Our reports are our own assessment, written from your resume and the job description you give us.'

export default function About() {
  const s = useSettings()
  return (
    <LegalPage title="About us">
      <p>{s.aboutText || DEFAULT_ABOUT}</p>
      <h2>What we offer</h2>
      <ul>
        <li>An ATS report that scores your resume against one job, with the evidence for each point.</li>
        <li>An improved resume, written from your own facts, as PDF and Word.</li>
        <li>A human-assisted career service, where our team finds and shortlists jobs and applies only after you approve each one.</li>
      </ul>
      <h2>What we do not do</h2>
      <p>
        We do not promise a job or an interview. Our scores are not an employer&apos;s ATS score. We never add experience, skills
        or numbers that you did not give us.
      </p>
      <h2>Who runs this</h2>
      <p>
        {shown(s.businessName, 'Business name')}, {shown(s.businessAddress, 'Registered business address')}.
      </p>
    </LegalPage>
  )
}
