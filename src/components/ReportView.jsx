import { Check, Copy, Download, FilePenLine } from 'lucide-react'
import { useState } from 'react'
import { downloadUrl } from '../api/reports.js'
import { PRIORITY_TEXT, REQUIREMENT_TYPES, STATUS_TEXT, band, scoreLabelsFor } from '../lib/scoreLabels.js'
import Button from './Button.jsx'
import ScoreSheet from './ScoreSheet.jsx'
import './ReportView.css'

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : null

const TEMPLATE_CHOICES = [
  ['CLASSIC', 'Classic'],
  ['MODERN', 'Modern'],
  ['COMPACT', 'Compact'],
]
const THEME_CHOICES = [
  ['NAVY', 'Navy'],
  ['TEAL', 'Teal'],
  ['CHARCOAL', 'Charcoal'],
]
const DENSITY_CHOICES = [
  ['COMFORTABLE', 'Comfortable spacing'],
  ['COMPACT', 'Tight spacing'],
]

function SaveLink() {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      setCopied(false)
    }
  }
  return (
    <div className="save">
      <p>
        <strong>Save this page's address.</strong> There is no account, so this link is the only way back to your report.
        Anyone who has it can read the report.
      </p>
      <Button variant="quiet" size="sm" onClick={copy}>
        {copied ? <Check aria-hidden="true" size={16} /> : <Copy aria-hidden="true" size={16} />}
        {copied ? 'Link copied' : 'Copy the link'}
      </Button>
    </div>
  )
}

export function Downloads({ reference, token, improvedResume, resumeOnly = false, version = 0 }) {
  const stored = improvedResume?.design || {}
  const [design, setDesign] = useState({
    template: stored.template || 'CLASSIC',
    theme: stored.theme || 'NAVY',
    density: stored.density || 'COMFORTABLE',
  })
  const [preview, setPreview] = useState(false)
  const choose = (name) => (event) => setDesign((current) => ({ ...current, [name]: event.target.value }))

  return (
    <section className="block" aria-labelledby="downloads">
      <h2 id="downloads">{resumeOnly ? 'Download your resume' : 'Downloads'}</h2>
      <div className="downloads">
        {!resumeOnly && (
          <div>
            <h3>Report</h3>
            <p className="muted">The full report as a PDF.</p>
            <Button href={downloadUrl(reference, token, 'report.pdf')} variant="quiet" size="sm">
              <Download aria-hidden="true" size={16} /> Report PDF
            </Button>
          </div>
        )}

        {improvedResume?.available && (
          <div>
            <h3>Improved resume</h3>
            <p className="muted">Pick a look. Both files are text you can select, so job portals can read them.</p>
            <div className="pickers">
              <label>
                Layout
                <select value={design.template} onChange={choose('template')}>
                  {TEMPLATE_CHOICES.map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Colour
                <select value={design.theme} onChange={choose('theme')}>
                  {THEME_CHOICES.map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Spacing
                <select value={design.density} onChange={choose('density')}>
                  {DENSITY_CHOICES.map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="downloads__buttons">
              <Button href={downloadUrl(reference, token, 'resume.pdf', { ...design, v: version })} variant="primary" size="sm">
                <Download aria-hidden="true" size={16} /> Resume PDF
              </Button>
              <Button href={downloadUrl(reference, token, 'resume.docx', { ...design, v: version })} variant="quiet" size="sm">
                <Download aria-hidden="true" size={16} /> Resume Word file
              </Button>
              <Button variant="quiet" size="sm" onClick={() => setPreview((open) => !open)} aria-expanded={preview}>
                {preview ? 'Hide preview' : 'Preview the PDF'}
              </Button>
            </div>
            {preview && (
              <iframe
                className="downloads__preview"
                title="Preview of your improved resume"
                src={downloadUrl(reference, token, 'resume.pdf', { ...design, inline: '1', v: version })}
              />
            )}
          </div>
        )}
      </div>
    </section>
  )
}

export function ResumeReview({ review }) {
  if (!review) return null
  const groups = [
    ['What we changed', review.changeNotes],
    ['Check these facts before you send it', review.needsConfirmation],
    ['Left as you wrote it, so no new claim slipped in', review.keptOriginal],
    ['Skills we did not add because your resume does not show them', review.removedSkills],
  ].filter(([, items]) => items?.length)
  if (!groups.length) return null
  return (
    <section className="block" aria-labelledby="review">
      <h2 id="review">About your improved resume</h2>
      <div className="review">
        {groups.map(([title, items]) => (
          <div key={title}>
            <h3>{title}</h3>
            <ul className="plain">
              {items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}

const IMPORTANCE_TITLE = { MUST_HAVE: 'Must have', IMPORTANT: 'Important', NICE_TO_HAVE: 'Nice to have' }

// The heart of the report: what this role needs most, and where the resume stands on each point.
function RoleNeeds({ needs, roleMode }) {
  if (!needs?.groups?.some((g) => g.items.length)) return null
  return (
    <section className="block" aria-labelledby="needs">
      <h2 id="needs">{roleMode ? 'What this role needs most' : 'What this job needs most'}</h2>
      {needs.summary && <p className="assessment">{needs.summary}</p>}
      {needs.topPriorities?.length > 0 && (
        <p>
          <strong>Start here:</strong> {needs.topPriorities.join(', ')}.
        </p>
      )}
      {needs.groups
        .filter((g) => g.items.length)
        .map((group) => (
          <div key={group.key} className="needs__group">
            <h3>{IMPORTANCE_TITLE[group.key] || group.title}</h3>
            <ul className="plain reqs">
              {group.items.map((item) => (
                <li key={item.requirement} className="req">
                  <span className={`badge badge--${String(item.status).toLowerCase()}`}>{STATUS_TEXT[item.status] || item.status}</span>
                  <div>
                    <strong>{item.requirement}</strong>
                    {item.evidence && (
                      <blockquote>
                        {item.evidence}
                        {item.location && <cite> {item.location}</cite>}
                      </blockquote>
                    )}
                    <p className="muted req__none">{item.hint}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}
      {[
        ['What the work involves', needs.responsibilities],
        ['Experience they expect', needs.experience],
      ]
        .filter(([, list]) => list?.length > 0)
        .map(([title, list]) => (
          <div key={title} className="needs__group">
            <h3>{title}</h3>
            <ul className="plain reqs">
              {list.map((entry) => (
                <li key={entry.requirement} className="req">
                  <span className={`badge badge--${String(entry.status).toLowerCase()}`}>{STATUS_TEXT[entry.status] || entry.status}</span>
                  <div>
                    <strong>{entry.requirement}</strong>
                    {entry.evidence && <blockquote>{entry.evidence}</blockquote>}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}
      {needs.expectations?.length > 0 && (
        <div className="needs__group">
          <h3>What employers also look for</h3>
          <ul className="plain bullets">
            {needs.expectations.map((text) => (
              <li key={text}>{text}</li>
            ))}
          </ul>
        </div>
      )}
      {needs.education && (
        <p className="needs__group">
          <strong>Education:</strong> {needs.education}
        </p>
      )}
    </section>
  )
}

// Plan 2: the improved resume is written after the customer answers a few questions.
function ResumeCta({ guided, reference, token }) {
  if (!guided?.available) return null
  const link = `/report/${encodeURIComponent(reference)}/resume#t=${encodeURIComponent(token)}`
  const ready = guided.stage === 'READY'
  const building = guided.stage === 'BUILDING'
  return (
    <section className="block cta" aria-labelledby="cta">
      <FilePenLine aria-hidden="true" size={28} />
      <div>
        <h2 id="cta">{ready ? 'Your improved resume is ready' : 'Next: build your improved resume'}</h2>
        <p>
          {ready
            ? 'Open it to compare scores, edit any line, and download the PDF or Word file.'
            : `Answer a few questions about what you have really done. It takes about 5 minutes, and you can skip any question. Your resume uses only the facts you give us. ${guided.questionCount} questions are waiting.`}
        </p>
        <Button to={link} variant="primary">
          {ready ? 'Open my resume' : building ? 'See progress' : 'Answer the questions'}
        </Button>
      </div>
    </section>
  )
}

// Everything the person reads. It takes the report as data so it can be shown without the network.
export default function ReportView({ report, reference, token }) {
  const data = report.reportData
  const roleMode = data.job?.analysisMode === 'ROLE_ONLY'
  const labels = scoreLabelsFor(roleMode)
  const scores = labels.filter(([key]) => typeof report.scores?.[key] === 'number').map(([key, label]) => ({
    label,
    value: report.scores[key],
  }))
  const left = labels.filter(([key]) => report.scores?.[key] == null).map(([, label]) => label)
  const overall = report.scores?.overall
  const expires = formatDate(report.expiresAt)
  const keywords = data.keywordAnalysis

  return (
    <div className="report">
      <header className="report__head">
        <p className="report__kicker">
          {data.job?.company ? `${data.job.roleTitle} at ${data.job.company}` : data.job?.roleTitle}
        </p>
        <h1>Your ATS report</h1>
        <p className="report__basis">
          {roleMode
            ? `Compared with what employers usually expect for this role${data.job?.focusSkills ? `, with a focus on ${data.job.focusSkills}` : ''}. No job posting was given, so check your resume against the real posting before you apply.`
            : 'Compared with the job description you gave us.'}
        </p>
        <p className="muted">
          Report {reference}
          {expires && ` · available until ${expires}`}
        </p>
        <SaveLink />
      </header>

      <ResumeCta guided={report.guided} reference={reference} token={token} />

      <section className="block report__scores" aria-labelledby="scores">
        <h2 id="scores">Scores</h2>
        <div className="report__scoregrid">
          {typeof overall === 'number' && (
            <div className={`overall overall--${band(overall)}`}>
              <span className="overall__value">{overall}</span>
              <span className="overall__label">Overall, out of 100</span>
            </div>
          )}
          <ScoreSheet title="How the score is made up" scores={scores} />
        </div>
        {left.length > 0 && (
          <p className="muted">Not scored for this resume: {left.join(', ')}. They did not apply to what you sent.</p>
        )}
        <p className="assessment">{data.overallAssessment}</p>
      </section>

      {data.atsReadability?.issues?.length > 0 && (
        <section className="block" aria-labelledby="readability">
          <h2 id="readability">Can an ATS read your file?</h2>
          <ul className="plain issues">
            {data.atsReadability.issues.map((issue) => (
              <li key={issue.code} className={`issue issue--${String(issue.severity).toLowerCase()}`}>
                {issue.message}
              </li>
            ))}
          </ul>
        </section>
      )}

      <RoleNeeds needs={data.roleNeeds} roleMode={roleMode} />

      {data.requirements?.length > 0 && !data.roleNeeds && (
        <section className="block" aria-labelledby="requirements">
          <h2 id="requirements">{roleMode ? 'What this role usually asks for' : 'What the job asks for'}</h2>
          <ul className="plain reqs">
            {data.requirements.map((item) => (
              <li key={`${item.type}-${item.requirement}`} className="req">
                <span className={`badge badge--${String(item.status).toLowerCase()}`}>{STATUS_TEXT[item.status] || item.status}</span>
                <div>
                  <strong>{item.requirement}</strong>{' '}
                  <span className="muted">{REQUIREMENT_TYPES[item.type] || item.type}</span>
                  {item.evidence ? (
                    <blockquote>
                      {item.evidence}
                      {item.location && <cite> {item.location}</cite>}
                    </blockquote>
                  ) : (
                    <p className="muted req__none">Nothing in your resume shows this.</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {keywords && keywords.total > 0 && (
        <section className="block" aria-labelledby="keywords">
          <h2 id="keywords">{roleMode ? 'Keywords for this role' : 'Keywords from the job description'}</h2>
          <p>
            Your resume uses {keywords.matched.length} of {keywords.total} ({keywords.coveragePercent}%).
          </p>
          <div className="chips">
            {keywords.matched.map((word) => (
              <span key={`m-${word}`} className="chip chip--found">
                {word}
              </span>
            ))}
            {keywords.missing.map((word) => (
              <span key={`x-${word}`} className="chip chip--missing">
                {word}
                <span className="visually-hidden"> (missing)</span>
              </span>
            ))}
          </div>
          <p className="muted">Add a missing word only where it is true for you.</p>
        </section>
      )}

      {data.strengths?.length > 0 && (
        <section className="block" aria-labelledby="strengths">
          <h2 id="strengths">What is working</h2>
          <ul className="plain ticks">
            {data.strengths.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      )}

      {data.weakSentences?.length > 0 && (
        <section className="block" aria-labelledby="weak">
          <h2 id="weak">Sentences to rewrite</h2>
          <ul className="plain weak">
            {data.weakSentences.map((item) => (
              <li key={item.original}>
                <p className="weak__original">
                  <mark>{item.original}</mark> {item.section && <span className="muted">{item.section}</span>}
                </p>
                <p>{item.whyWeak}</p>
                {item.suggestion && (
                  <p className="weak__suggestion">
                    <strong>Try:</strong> {item.suggestion}
                  </p>
                )}
                {item.needsInfo && <p className="muted">To make it stronger: {item.needsInfo}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}

      {data.missingInformation?.length > 0 && (
        <section className="block" aria-labelledby="questions">
          <h2 id="questions">What we need from you</h2>
          <p className="muted">Answer these in your own words. Your answers are what make the resume stronger.</p>
          <ul className="plain bullets">
            {data.missingInformation.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      )}

      {data.recommendations?.length > 0 && (
        <section className="block" aria-labelledby="recs">
          <h2 id="recs">Fix list</h2>
          <ul className="plain recs">
            {data.recommendations.map((item) => (
              <li key={item.title} className={`rec rec--${String(item.priority).toLowerCase()}`}>
                <span className="rec__priority">{PRIORITY_TEXT[item.priority] || item.priority}</span>
                <strong>{item.title}</strong>
                <p>{item.detail}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {data.actionPlan?.length > 0 && (
        <section className="block" aria-labelledby="plan">
          <h2 id="plan">Action plan</h2>
          <ol className="steps-list">
            {data.actionPlan.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
        </section>
      )}

      <Downloads reference={reference} token={token} improvedResume={report.improvedResume} />
      <ResumeReview review={report.improvedResume?.review} />
      {report.improvedResume?.available && <ResumeCta guided={report.guided} reference={reference} token={token} />}

      {data.disclaimers?.length > 0 && (
        <section className="block disclaimers" aria-labelledby="notes">
          <h2 id="notes">Please read</h2>
          <ul className="plain bullets">
            {data.disclaimers.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
