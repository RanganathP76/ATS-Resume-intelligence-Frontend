import { Link } from 'react-router-dom'
import { PLANS } from '../../config/plans.js'
import { formatRupees } from '../../lib/format.js'
import { useSettings } from '../../settings/SettingsContext.jsx'
import LegalPage from './LegalPage.jsx'

export default function Pricing() {
  const { gstin } = useSettings()
  return (
    <LegalPage title="Pricing">
      <p>All prices are in Indian rupees (INR). You pay once per order. There are no subscriptions and no hidden charges.</p>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Plan</th>
              <th>What you get</th>
              <th>Price</th>
            </tr>
          </thead>
          <tbody>
            {PLANS.map((plan) => (
              <tr key={plan.code}>
                <td>
                  <Link to={`/start/${plan.slug}`}>{plan.name}</Link>
                </td>
                <td>{plan.summary}</td>
                <td>{formatRupees(plan.pricePaise)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        The price shown at checkout is the price you pay.{gstin ? ` Our GSTIN is ${gstin}.` : ''} Payments are processed by
        Razorpay. See our <Link to="/refunds">refund policy</Link> and <Link to="/delivery">delivery policy</Link>.
      </p>
    </LegalPage>
  )
}
