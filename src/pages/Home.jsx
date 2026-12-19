import Button from '../components/Button.jsx'
import Faq from '../components/Faq.jsx'
import Plans from '../components/Plans.jsx'
import ResumePaper from '../components/ResumePaper.jsx'
import ScoreSheet from '../components/ScoreSheet.jsx'
import Steps from '../components/Steps.jsx'
import { PLANS } from '../config/plans.js'
import { formatRupees } from '../lib/format.js'
import useDocumentTitle from '../lib/useDocumentTitle.js'
import './Home.css'

const SAMPLE_SCORES = [
  { label: 'ATS readability', value: 82 },
  { label: 'Job description match', value: 58 },
  { label: 'Skills match', value: 61 },
  { label: 'Experience relevance', value: 48 },
  { label: 'Project relevance', value: 70 },
  { label: 'Keyword coverage', value: 52 },
  { label: 'Resume structure', value: 88 },
  { label: 'Recruiter readiness', value: 55 },
]

export default function Home() {
  useDocumentTitle('')

  return (
    <>
      <section className="hero">
        <div className="container hero__grid">
          <div className="hero__copy">
            <h1>See why your resume gets filtered out</h1>
            <p className="hero__lead">
              Upload your resume and the job you want. In about a minute you get a scored report that shows what to
              fix, line by line.
            </p>
            <div className="hero__actions">
              <Button to="/start/plan-1">Get my report for {formatRupees(PLANS[0].pricePaise)}</Button>
              <Button to={{ pathname: '/', hash: '#plans' }} variant="quiet">
                Compare plans
              </Button>
            </div>
            <p className="hero__fine">
              Scores are our own assessment of your resume against the job description or role you choose. They are not an employer&apos;s
              ATS score and do not predict hiring decisions.
            </p>
          </div>
          <ResumePaper />
        </div>
      </section>

      <section className="section section--paper" id="report">
        <div className="container split">
          <div>
            <h2>Every score shows its evidence</h2>
            <p>
              Each report covers eight scores. Behind them you see which job requirements your resume meets, partly
              meets or misses, the exact sentences that read as weak, and what to fix first.
            </p>
            <p className="muted">
              A low score is not a verdict on you. It marks the lines where a recruiter, or the software that sorts
              resumes before one sees them, may stop reading.
            </p>
          </div>
          <ScoreSheet
            title="A sample report, marketing fresher"
            scores={SAMPLE_SCORES}
            caption="Sample figures for illustration. Your scores depend on your resume and the job or role you choose."
          />
        </div>
      </section>

      <section className="section" id="plans">
        <div className="container">
          <h2>Pick what you need</h2>
          <p className="muted section__intro">
            Start with the report. Add the rewritten resume if you want it done for you. Or have a person run the job
            search with you.
          </p>
          <Plans />
        </div>
      </section>

      <section className="section section--paper" id="how">
        <div className="container">
          <h2>From upload to report in three steps</h2>
          <Steps />
        </div>
      </section>

      <section className="section" id="faq">
        <div className="container split split--faq">
          <h2>Questions people ask first</h2>
          <Faq />
        </div>
      </section>
    </>
  )
}
