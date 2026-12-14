import { CircleAlert, CircleCheck } from 'lucide-react'
import './ResumePaper.css'

// An example resume, marked up the way the report marks yours. Purely illustrative.
export default function ResumePaper() {
  return (
    <figure
      className="paper"
      role="img"
      aria-label="A sample resume. Two vague lines are highlighted, and a note says the job asks for SQL, which the resume never mentions. The sample score is 64 out of 100."
    >
      <div className="paper__sheet" aria-hidden="true">
        <div className="paper__stamp">
          <strong>64</strong>
          <span>sample score</span>
        </div>

        <p className="paper__name">Priya Nair</p>
        <p className="paper__title">Growth Marketing Associate</p>

        <p className="paper__heading">Experience</p>
        <p className="paper__role">Marketing intern, Brightside Foods</p>
        <ul>
          <li className="paper__item">
            <span className="mark" style={{ '--delay': '0.5s' }}>
              Responsible for social media pages
            </span>
            <span className="paper__note">
              <CircleAlert size={15} /> No result or number
            </span>
          </li>
          <li className="paper__item">
            <span className="mark" style={{ '--delay': '1.2s' }}>
              Worked on email campaigns
            </span>
            <span className="paper__note">
              <CircleAlert size={15} /> What changed because of it?
            </span>
          </li>
          <li className="paper__item">
            Cut cost per lead from ₹310 to ₹190 across 4 Meta campaigns
            <span className="paper__note paper__note--good">
              <CircleCheck size={15} /> Specific. Keep this one.
            </span>
          </li>
        </ul>

        <p className="paper__heading">Skills</p>
        <p className="paper__skills">Meta Ads Manager, Google Analytics, Excel, Canva</p>
        <span className="paper__note">
          <CircleAlert size={15} /> The job asks for SQL. It is not here.
        </span>
      </div>
    </figure>
  )
}
