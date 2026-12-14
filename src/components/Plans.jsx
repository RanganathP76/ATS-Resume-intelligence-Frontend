import { Check } from 'lucide-react'
import { PLANS } from '../config/plans.js'
import { formatRupees } from '../lib/format.js'
import Button from './Button.jsx'
import './Plans.css'

const instant = PLANS.filter((plan) => plan.kind === 'instant')
const assisted = PLANS.filter((plan) => plan.kind === 'assisted')

export default function Plans() {
  return (
    <div className="plans">
      <div className="plans__instant">
        <h3>Instant reports</h3>
        <p className="muted">Ready in about a minute. No sign-in. Pay once, per resume.</p>
        <ul>
          {instant.map((plan) => (
            <li className="plan" key={plan.code}>
              <div className="plan__head">
                <h4 className="plan__name">{plan.name}</h4>
                <p className="plan__price">{formatRupees(plan.pricePaise)}</p>
              </div>
              <p className="plan__summary">{plan.summary}</p>
              <ul className="plan__points">
                {plan.points.map((point) => (
                  <li key={point}>
                    <Check size={18} aria-hidden="true" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
              <Button to={`/start/${plan.slug}`} variant={plan.code === 'PLAN_2' ? 'primary' : 'quiet'}>
                {plan.cta}
              </Button>
            </li>
          ))}
        </ul>
      </div>

      {assisted.map((plan) => (
        <div className="plans__assisted" key={plan.code}>
          <h3>With a person</h3>
          <div className="plan__head">
            <h4 className="plan__name">{plan.name}</h4>
            <p className="plan__price">{formatRupees(plan.pricePaise)}</p>
          </div>
          <p className="plan__summary">{plan.summary}</p>
          <ul className="plan__points">
            {plan.points.map((point) => (
              <li key={point}>
                <Check size={18} aria-hidden="true" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
          <p className="plans__note">{plan.note} You sign in with Google so we can reach you.</p>
          <Button to={`/start/${plan.slug}`} variant="highlight">
            {plan.cta}
          </Button>
        </div>
      ))}
    </div>
  )
}
