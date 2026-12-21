import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { getGuided, rescoreResume, saveAnswers, saveResumeEdits, startBuild } from '../api/reports.js'
import Button from '../components/Button.jsx'
import { Downloads, ResumeReview } from '../components/ReportView.jsx'
import ResumeEditor from '../components/ResumeEditor.jsx'
import ScoreCompare from '../components/ScoreCompare.jsx'
import useDocumentTitle from '../lib/useDocumentTitle.js'
import './GuidedResume.css'

const tokenFromHash = (hash) => new URLSearchParams(hash.replace(/^#/, '')).get('t') || ''

const SKILL_CHOICES = [
  ['HAVE', 'I have used it'],
  ['LEARNING', 'I am learning it'],
  ['NONE', 'I do not have it'],
]

const SECTIONS = [
  ['SKILL', 'Skills and tools this role asks for', 'Choose what is true for you. If you have used it, tell us where.'],
  ['DETAIL', 'Make your weaker lines specific', 'Numbers, size and results make a line count. Only write what you know.'],
  ['INFO', 'A few more things', 'Leave any of these empty if they do not apply.'],
]

// ---------- the questions ----------
function Question({ question, answer, onChange }) {
  const detail = answer?.detail || ''
  if (question.kind === 'SKILL') {
    const choice = answer?.response && answer.response !== 'SKIP' ? answer.response : ''
    return (
      <fieldset className="q">
        <legend>
          {question.prompt}
          {question.importanceText && <span className={`q__tag q__tag--${question.importance?.toLowerCase()}`}>{question.importanceText}</span>}
        </legend>
        {question.help && <p className="muted q__help">{question.help}</p>}
        <div className="q__choices">
          {SKILL_CHOICES.map(([value, label]) => (
            <label key={value} className={`q__choice${choice === value ? ' q__choice--on' : ''}`}>
              <input
                type="radio"
                name={question.id}
                value={value}
                checked={choice === value}
                onChange={() => onChange({ questionId: question.id, response: value, detail: value === 'HAVE' ? detail : '' })}
              />
              {label}
            </label>
          ))}
        </div>
        {choice === 'HAVE' && (
          <div className="q__detail">
            <label htmlFor={`${question.id}-d`}>{question.detailPrompt}</label>
            <textarea
              id={`${question.id}-d`}
              rows={3}
              maxLength={600}
              value={detail}
              onChange={(e) => onChange({ questionId: question.id, response: 'HAVE', detail: e.target.value })}
            />
          </div>
        )}
        {!choice && <p className="muted q__skip">Not answered. We will leave it out.</p>}
      </fieldset>
    )
  }
  return (
    <div className="q">
      <label className="q__label" htmlFor={question.id}>
        {question.prompt}
      </label>
      {question.help && <p className="muted q__help">{question.help}</p>}
      <textarea
        id={question.id}
        rows={3}
        maxLength={600}
        value={detail}
        onChange={(e) => onChange({ questionId: question.id, response: e.target.value.trim() ? 'ANSWERED' : 'SKIP', detail: e.target.value })}
      />
    </div>
  )
}

export function Questions({ questions, answers, setAnswer }) {
  return SECTIONS.map(([kind, title, hint]) => {
    const list = questions.filter((q) => q.kind === kind)
    if (!list.length) return null
    return (
      <section key={kind} className="guided__group" aria-labelledby={`g-${kind}`}>
        <h2 id={`g-${kind}`}>{title}</h2>
        <p className="muted">{hint}</p>
        {list.map((q) => (
          <Question key={q.id} question={q} answer={answers[q.id]} onChange={setAnswer} />
        ))}
      </section>
    )
  })
}

const answeredIn = (answers) => Object.values(answers).filter((a) => a.response && a.response !== 'SKIP').length

// ---------- the page ----------
export default function GuidedResume() {
  const { reference } = useParams()
  const { hash } = useLocation()
  const token = tokenFromHash(hash)
  useDocumentTitle('Build your improved resume')

  const [phase, setPhase] = useState(token ? 'loading' : 'error')
  const [error, setError] = useState(token ? null : 'This link is missing its access code. Use the full link you saved.')
  const [data, setData] = useState(null) // { guided, resume }
  const [answers, setAnswers] = useState({})
  const [saveState, setSaveState] = useState('idle')
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState(null)
  const [draft, setDraft] = useState(null)
  const [dirty, setDirty] = useState(false)
  const [version, setVersion] = useState(0)
  const [showQuestions, setShowQuestions] = useState(false)
  const firstLoad = useRef(true)
  const answersReady = useRef(false)

  const apply = useCallback((next) => {
    setData(next)
    if (next.resume) {
      setDraft(next.resume.content)
      setDirty(false)
    }
  }, [])

  const load = useCallback(async () => {
    try {
      const next = await getGuided(reference, token)
      if (firstLoad.current) {
        firstLoad.current = false
        const map = {}
        for (const a of next.guided.answers || []) map[a.questionId] = a
        setAnswers(map)
        answersReady.current = true
      }
      apply(next)
      setPhase('ready')
      return next
    } catch (e) {
      setError(e.status === 410 ? 'This report has passed its 30 days and was deleted.' : e.message)
      setPhase('error')
      return null
    }
  }, [reference, token, apply])

  useEffect(() => {
    if (token) load()
  }, [token, load])

  // While the resume is being written, check every 2 seconds.
  const stage = data?.guided?.stage
  useEffect(() => {
    if (stage !== 'BUILDING') return undefined
    const timer = setInterval(async () => {
      const next = await load()
      if (next && next.guided.stage !== 'BUILDING') {
        setVersion((v) => v + 1)
        setShowQuestions(false)
      }
    }, 2000)
    return () => clearInterval(timer)
  }, [stage, load])

  const answerList = useMemo(() => Object.values(answers), [answers])

  // Save answers a moment after the person stops typing.
  useEffect(() => {
    if (!answersReady.current || phase !== 'ready' || stage === 'BUILDING') return undefined
    setSaveState('saving')
    const timer = setTimeout(async () => {
      try {
        await saveAnswers(reference, token, answerList)
        setSaveState('saved')
      } catch {
        setSaveState('error')
      }
    }, 900)
    return () => clearTimeout(timer)
  }, [answerList, phase, stage, reference, token])

  const setAnswer = (answer) => setAnswers((current) => ({ ...current, [answer.questionId]: answer }))

  const build = async () => {
    setBusy(true)
    setNotice(null)
    try {
      await startBuild(reference, token, answerList)
      setData((current) => ({ ...current, guided: { ...current.guided, stage: 'BUILDING', error: null } }))
    } catch (e) {
      setNotice(e.message)
    } finally {
      setBusy(false)
    }
  }

  const saveEdits = async () => {
    setBusy(true)
    setNotice(null)
    try {
      const result = await saveResumeEdits(reference, token, draft)
      setData((current) => ({
        ...current,
        resume: result.resume,
        guided: { ...current.guided, afterScores: current.guided.afterScores ? { ...current.guided.afterScores, stale: true } : null },
      }))
      setDirty(false)
      setVersion((v) => v + 1)
      setNotice('Your changes are saved. The downloads now use your text.')
    } catch (e) {
      setNotice(e.message)
    } finally {
      setBusy(false)
    }
  }

  const rescore = async () => {
    setBusy(true)
    setNotice(null)
    try {
      const result = await rescoreResume(reference, token)
      setData((current) => ({
        ...current,
        guided: { ...current.guided, afterScores: result.afterScores, rescoresLeft: Math.max(0, (current.guided.rescoresLeft || 1) - 1) },
      }))
    } catch (e) {
      setNotice(e.message)
    } finally {
      setBusy(false)
    }
  }

  const back = `/report/${encodeURIComponent(reference)}#t=${encodeURIComponent(token)}`

  if (phase === 'loading') {
    return (
      <section className="section">
        <div className="container">
          <p role="status">Opening your resume builder…</p>
        </div>
      </section>
    )
  }
  if (phase === 'error') {
    return (
      <section className="section">
        <div className="container guided">
          <h1>We could not open this page</h1>
          <p role="alert">{error}</p>
          <Button to="/" variant="quiet">
            Back to the home page
          </Button>
        </div>
      </section>
    )
  }

  const g = data.guided
  const resume = data.resume
  const roleMode = data.job?.analysisMode === 'ROLE_ONLY'
  const answered = answeredIn(answers)
  const hasResume = Boolean(resume?.content)

  return (
    <section className="section">
      <div className="container guided">
        <p>
          <Link to={back}>Back to your report</Link>
        </p>
        <h1>{hasResume ? 'Your improved resume' : 'Build your improved resume'}</h1>
        {data.job?.roleTitle && <p className="muted">For: {data.job.roleTitle}</p>}

        {g.stage === 'BUILDING' && (
          <div className="guided__wait" role="status">
            <p>
              <strong>Writing your resume…</strong>
            </p>
            <p className="muted">This takes up to a minute. Stay on this page. We will show it as soon as it is ready.</p>
          </div>
        )}

        {g.stage !== 'BUILDING' && !hasResume && (
          <>
            <ul className="guided__promise">
              <li>
                <strong>Only true facts.</strong> We never add a skill, a number or a result you did not tell us.
              </li>
              <li>
                <strong>Skip anything.</strong> Unanswered questions are left out of the resume.
              </li>
              <li>
                <strong>You decide.</strong> You can edit every line before you download.
              </li>
            </ul>
            {g.stage === 'FAILED' && <p role="alert">{g.error || 'We could not build your resume. Please try again.'}</p>}
            <Questions questions={g.questions} answers={answers} setAnswer={setAnswer} />
            <div className="guided__actions">
              <Button variant="primary" onClick={build} disabled={busy}>
                {answered ? `Build my resume with ${answered} answer${answered === 1 ? '' : 's'}` : 'Build my resume without answering'}
              </Button>
              <p className="muted" role="status">
                {saveState === 'saving' && 'Saving your answers…'}
                {saveState === 'saved' && 'Your answers are saved. You can close this page and come back to the same link.'}
                {saveState === 'error' && 'We could not save your answers just now. They will be saved when you build.'}
                {saveState === 'idle' && 'Your answers are saved as you type.'}
              </p>
              <p className="muted">{g.buildsLeft} builds left for this report, including this one.</p>
            </div>
          </>
        )}

        {notice && (
          <p className="guided__notice" role="status">
            {notice}
          </p>
        )}

        {g.stage !== 'BUILDING' && hasResume && (
          <>
            {g.error && <p role="alert">{g.error}</p>}
            <section className="block" aria-labelledby="compare">
              <h2 id="compare">Before and after</h2>
              <ScoreCompare afterScores={g.afterScores} roleMode={roleMode} />
              <div className="guided__actions guided__actions--row">
                <Button variant="quiet" size="sm" onClick={rescore} disabled={busy || g.rescoresLeft === 0}>
                  Check the score again
                </Button>
                <span className="muted">{g.rescoresLeft} score checks left</span>
              </div>
            </section>

            <ResumeReview review={resume.review} />
            {resume.review?.summary && (
              <p className="guided__summary">{resume.review.summary}</p>
            )}

            <section className="block" aria-labelledby="edit">
              <h2 id="edit">Edit your resume</h2>
              <p className="muted">
                Change anything that is not exactly right. Add real numbers where the review above asks for them. Then save,
                and the downloads use your text.
              </p>
              <ResumeEditor
                key={`editor-${version}-${resume.edited ? 'e' : 'o'}`}
                content={draft}
                onChange={(next) => {
                  setDraft(next)
                  setDirty(true)
                }}
              />
              <div className="guided__actions guided__actions--row">
                <Button variant="primary" onClick={saveEdits} disabled={busy || !dirty}>
                  Save my changes
                </Button>
                {dirty && <span className="muted">You have changes that are not saved.</span>}
              </div>
            </section>

            <Downloads
              reference={reference}
              token={token}
              improvedResume={{ available: true, design: data.resume.design }}
              resumeOnly
              version={version}
            />

            <section className="block" aria-labelledby="rebuild">
              <h2 id="rebuild">Change your answers and build again</h2>
              {g.buildsLeft > 0 ? (
                <>
                  <p className="muted">
                    A new build replaces the current resume, including your edits. {g.buildsLeft} build
                    {g.buildsLeft === 1 ? '' : 's'} left.
                  </p>
                  <Button variant="quiet" size="sm" onClick={() => setShowQuestions((open) => !open)} aria-expanded={showQuestions}>
                    {showQuestions ? 'Hide the questions' : 'Show the questions'}
                  </Button>
                  {showQuestions && (
                    <>
                      <Questions questions={g.questions} answers={answers} setAnswer={setAnswer} />
                      <div className="guided__actions">
                        <Button variant="primary" onClick={build} disabled={busy}>
                          Build again with {answered} answer{answered === 1 ? '' : 's'}
                        </Button>
                      </div>
                    </>
                  )}
                </>
              ) : (
                <p className="muted">You have used all the builds for this report. You can still edit the text above.</p>
              )}
            </section>
          </>
        )}
      </div>
    </section>
  )
}
