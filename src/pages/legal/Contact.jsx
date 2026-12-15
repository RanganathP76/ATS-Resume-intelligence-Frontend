import { shown, useSettings } from '../../settings/SettingsContext.jsx'
import LegalPage from './LegalPage.jsx'

export default function Contact() {
  const s = useSettings()
  const email = shown(s.supportEmail, 'Support email')
  const grievanceEmail = s.grievanceEmail || s.supportEmail
  return (
    <LegalPage title="Contact us">
      <p>Write to us if you need help with an order, a report, a refund or the career service. Always include your order number.</p>
      <h2>How to reach us</h2>
      <ul>
        <li>
          Email: {s.supportEmail ? <a href={`mailto:${s.supportEmail}`}>{s.supportEmail}</a> : email}
        </li>
        <li>
          Phone: {s.supportPhone ? <a href={`tel:${s.supportPhone.replace(/[^\d+]/g, '')}`}>{s.supportPhone}</a> : shown('', 'Support phone')}
        </li>
        {s.whatsappNumber && (
          <li>
            WhatsApp:{' '}
            <a href={`https://wa.me/${s.whatsappNumber.replace(/\D/g, '')}`} rel="noreferrer" target="_blank">
              {s.whatsappNumber}
            </a>
          </li>
        )}
        <li>Hours: {shown(s.supportHours, 'Support hours')}</li>
      </ul>
      <h2>Our business</h2>
      <p>
        {shown(s.businessName, 'Business name')}
        <br />
        {shown(s.businessAddress, 'Registered business address')}
      </p>
      {s.gstin && <p>GSTIN: {s.gstin}</p>}
      <h2>Grievance officer</h2>
      <p>
        For complaints about your data or this service, write to {shown(s.grievanceName, 'Grievance officer name')} at{' '}
        {grievanceEmail ? <a href={`mailto:${grievanceEmail}`}>{grievanceEmail}</a> : shown('', 'Grievance email')}. We aim to
        answer within 3 working days.
      </p>
    </LegalPage>
  )
}
