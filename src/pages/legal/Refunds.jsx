import { POLICY } from '../../config/policy.js'
import { shown, useSettings } from '../../settings/SettingsContext.jsx'
import LegalPage from './LegalPage.jsx'

export default function Refunds() {
  const s = useSettings()
  const businessName = shown(s.businessName, 'Business name')
  const businessAddress = shown(s.businessAddress, 'Registered business address')
  const supportEmail = shown(s.supportEmail, 'Support email')
  return (
    <LegalPage title="Refund policy">
      <p>
        We want you to get what you paid for. This page says when you can get your money back. To ask for a refund, write to{' '}
        {supportEmail} within {s.refundRequestDays} days of your payment, with your order number.
      </p>

      <h2>ATS report, and report with improved resume</h2>
      <p>
        These are digital services, delivered straight after payment. Once your report is delivered, we cannot take it back, so
        we do not refund because you are unhappy with the scores. You get a full refund if:
      </p>
      <ul>
        <li>your payment was taken but you did not get your report, and we could not fix it;</li>
        <li>you were charged more than once for the same order;</li>
        <li>the report could not be made because of a fault on our side, for example it could not read a normal, readable resume.</li>
      </ul>
      <p>
        If the report has a clear mistake, such as it describes a resume that is not yours, tell us. We will redo it or refund
        you.
      </p>

      <h2>Human-assisted career service</h2>
      <ul>
        <li>
          You get a full refund if you ask before our team has contacted you, or if we have not contacted you within{' '}
          {s.premiumContactWithinWorkingDays} working days of your payment.
        </li>
        <li>
          Once our team has started work on your case, we cannot refund the fee, because the work has been done. We cannot
          guarantee a job or an interview, so a refund is not available because you did not get one.
        </li>
        <li>If we made a serious mistake in the service, tell us. We will look at your case and decide fairly, which may include a refund.</li>
      </ul>

      <h2>How refunds are paid</h2>
      <p>
        We refund to the same payment method you used. After we approve a refund it usually reaches you in{' '}
        {s.refundProcessingDays}, depending on your bank or card provider.
      </p>

      <h2>If a payment failed</h2>
      <p>
        If money left your account but the payment shows as failed, the bank normally returns it automatically within a few
        working days. If it does not, write to us with your payment reference and we will help.
      </p>

      <h2>Contact</h2>
      <p>
        {businessName}, {businessAddress}. Email {supportEmail}.
      </p>
    </LegalPage>
  )
}
