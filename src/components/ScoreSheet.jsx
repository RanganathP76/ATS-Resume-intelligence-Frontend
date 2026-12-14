import './ScoreSheet.css'

const band = (value) => (value >= 75 ? 'good' : value >= 50 ? 'fair' : 'weak')

// A column of scores with bars. Red below 50, amber from 50, green from 75.
export default function ScoreSheet({ title, caption, scores }) {
  return (
    <figure className="sheet">
      <figcaption className="sheet__title">{title}</figcaption>
      <ul>
        {scores.map((score) => (
          <li className="sheet__row" key={score.label}>
            <span className="sheet__label">{score.label}</span>
            <span className="sheet__track" aria-hidden="true">
              <span className={`sheet__fill sheet__fill--${band(score.value)}`} style={{ width: `${score.value}%` }} />
            </span>
            <span className="sheet__value">
              {score.value}
              <span className="visually-hidden"> out of 100</span>
            </span>
          </li>
        ))}
      </ul>
      {caption && <p className="sheet__caption">{caption}</p>}
    </figure>
  )
}
