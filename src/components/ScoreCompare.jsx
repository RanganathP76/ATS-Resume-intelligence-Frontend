import { scoreLabelsFor } from '../lib/scoreLabels.js'
import './ScoreCompare.css'

const STATUS = { MISSING: 'Missing', WEAK: 'Partly met', MATCHED: 'Met' }

// Before and after, measured against the same expectations.
export default function ScoreCompare({ afterScores, roleMode }) {
  if (!afterScores) {
    return (
      <p className="muted">
        We could not measure the new resume this time. Press "Check the score again" once you have finished editing.
      </p>
    )
  }
  const rows = [['overall', 'Overall'], ...scoreLabelsFor(roleMode)].filter(
    ([key]) => typeof afterScores.before?.[key] === 'number' || typeof afterScores.after?.[key] === 'number',
  )

  return (
    <div className="compare">
      {afterScores.stale && (
        <p className="compare__stale" role="status">
          You changed the text after these scores were worked out. Press "Check the score again" to update them.
        </p>
      )}
      <table>
        <caption className="visually-hidden">Scores before and after</caption>
        <thead>
          <tr>
            <th scope="col">Score</th>
            <th scope="col">Before</th>
            <th scope="col">After</th>
            <th scope="col">Change</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([key, label]) => {
            const before = afterScores.before?.[key]
            const after = afterScores.after?.[key]
            const change = typeof before === 'number' && typeof after === 'number' ? after - before : null
            const tone = change === null || change === 0 ? 'same' : change > 0 ? 'up' : 'down'
            return (
              <tr key={key} className={key === 'overall' ? 'compare__overall' : undefined}>
                <th scope="row">{label}</th>
                <td>{before ?? '–'}</td>
                <td>{after ?? '–'}</td>
                <td className={`compare__change compare__change--${tone}`}>
                  {change === null ? '–' : change > 0 ? `+${change}` : change === 0 ? 'No change' : change}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>

      {afterScores.improved?.length > 0 && (
        <div>
          <h3>Now better shown</h3>
          <ul className="plain compare__list">
            {afterScores.improved.map((r) => (
              <li key={r.requirement}>
                <strong>{r.requirement}</strong>: {STATUS[r.from]} to {STATUS[r.to]}
              </li>
            ))}
          </ul>
        </div>
      )}
      {afterScores.declined?.length > 0 && (
        <div>
          <h3>Weaker than before</h3>
          <ul className="plain compare__list">
            {afterScores.declined.map((r) => (
              <li key={r.requirement}>
                <strong>{r.requirement}</strong>: {STATUS[r.from]} to {STATUS[r.to]}
              </li>
            ))}
          </ul>
          <p className="muted">Check these lines in your resume. You can edit them below.</p>
        </div>
      )}
      {afterScores.improved?.length === 0 && afterScores.declined?.length === 0 && (
        <p className="muted">
          No requirement changed its status. That happens when your resume already showed what the role asks for. Adding
          true details in the questions is what moves the score.
        </p>
      )}
      <p className="muted compare__note">{afterScores.note}</p>
    </div>
  )
}
