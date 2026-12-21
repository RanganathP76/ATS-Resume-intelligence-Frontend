import { useState } from 'react'
import './ResumeEditor.css'

// Change one value deep inside the resume without touching the rest.
const setAt = (object, path, value) => {
  const copy = structuredClone(object)
  let node = copy
  for (let i = 0; i < path.length - 1; i += 1) {
    if (node[path[i]] === undefined || node[path[i]] === null) node[path[i]] = typeof path[i + 1] === 'number' ? [] : {}
    node = node[path[i]]
  }
  node[path[path.length - 1]] = value
  return copy
}

let counter = 0
const useFieldId = () => {
  const [id] = useState(() => `ed-${(counter += 1)}`)
  return id
}

function Text({ label, value, onChange, rows, max }) {
  const id = useFieldId()
  return (
    <div className="ed__field">
      <label htmlFor={id}>{label}</label>
      {rows ? (
        <textarea id={id} rows={rows} value={value ?? ''} maxLength={max} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input id={id} value={value ?? ''} maxLength={max} onChange={(e) => onChange(e.target.value)} />
      )}
    </div>
  )
}

// One item per line, or separated by commas. Local text keeps typing smooth.
function List({ label, values, onChange, mode = 'lines', max }) {
  const id = useFieldId()
  const join = mode === 'lines' ? '\n' : ', '
  const [text, setText] = useState((values || []).join(join))
  const parse = (raw) =>
    (mode === 'lines' ? raw.split('\n') : raw.split(','))
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, max)
  return (
    <div className="ed__field">
      <label htmlFor={id}>
        {label} <span className="muted">{mode === 'lines' ? '(one on each line)' : '(separate with commas)'}</span>
      </label>
      <textarea
        id={id}
        rows={mode === 'lines' ? Math.min(8, Math.max(3, text.split('\n').length + 1)) : 2}
        value={text}
        onChange={(e) => {
          setText(e.target.value)
          onChange(parse(e.target.value))
        }}
      />
    </div>
  )
}

function Section({ title, count, children, open = false }) {
  return (
    <details className="ed__section" open={open}>
      <summary>
        {title}
        {count !== undefined && <span className="muted"> ({count})</span>}
      </summary>
      <div className="ed__body">{children}</div>
    </details>
  )
}

// Every line of the resume can be edited. Entries cannot be added or removed here.
export default function ResumeEditor({ content, onChange }) {
  const set = (path) => (value) => onChange(setAt(content, path, value))
  const c = content.candidate || {}
  const skills = content.skills || {}

  return (
    <div className="ed">
      <Section title="Name, headline and contact" open>
        <Text label="Full name" value={c.fullName} onChange={set(['candidate', 'fullName'])} max={120} />
        <Text label="Headline" value={c.headline} onChange={set(['candidate', 'headline'])} max={200} />
        <Text label="Tagline" value={c.tagline} onChange={set(['candidate', 'tagline'])} max={250} />
        <Text label="Availability" value={c.availability} onChange={set(['candidate', 'availability'])} max={200} />
        <div className="ed__row">
          <Text label="Email" value={c.email} onChange={set(['candidate', 'email'])} max={254} />
          <Text label="Phone" value={c.phone} onChange={set(['candidate', 'phone'])} max={30} />
          <Text label="Location" value={c.location} onChange={set(['candidate', 'location'])} max={150} />
        </div>
        <div className="ed__row">
          <Text label="LinkedIn" value={c.linkedin} onChange={set(['candidate', 'linkedin'])} max={300} />
          <Text label="GitHub" value={c.github} onChange={set(['candidate', 'github'])} max={300} />
          <Text label="Portfolio" value={c.portfolio} onChange={set(['candidate', 'portfolio'])} max={300} />
        </div>
      </Section>

      <Section title="Summary" open>
        <Text label="Summary" value={content.summary} onChange={set(['summary'])} rows={4} max={2000} />
      </Section>

      {content.experience?.length > 0 && (
        <Section title="Experience" count={content.experience.length}>
          {content.experience.map((e, i) => (
            <fieldset key={i} className="ed__entry">
              <legend>{e.title || e.company || `Entry ${i + 1}`}</legend>
              <div className="ed__row">
                <Text label="Title" value={e.title} onChange={set(['experience', i, 'title'])} max={150} />
                <Text label="Company" value={e.company} onChange={set(['experience', i, 'company'])} max={150} />
                <Text label="Location" value={e.location} onChange={set(['experience', i, 'location'])} max={150} />
              </div>
              <div className="ed__row">
                <Text label="Start" value={e.startDate} onChange={set(['experience', i, 'startDate'])} max={40} />
                <Text label="End" value={e.endDate} onChange={set(['experience', i, 'endDate'])} max={40} />
              </div>
              <List label="Bullet points" values={e.bullets} onChange={set(['experience', i, 'bullets'])} max={20} />
            </fieldset>
          ))}
        </Section>
      )}

      {content.projects?.length > 0 && (
        <Section title="Projects" count={content.projects.length}>
          {content.projects.map((p, i) => (
            <fieldset key={i} className="ed__entry">
              <legend>{p.name || `Project ${i + 1}`}</legend>
              <Text label="Name" value={p.name} onChange={set(['projects', i, 'name'])} max={150} />
              <Text label="Description" value={p.description} onChange={set(['projects', i, 'description'])} rows={2} max={1000} />
              <div className="ed__row">
                <Text label="Start" value={p.startDate} onChange={set(['projects', i, 'startDate'])} max={40} />
                <Text label="End" value={p.endDate} onChange={set(['projects', i, 'endDate'])} max={40} />
                <Text label="Status" value={p.status} onChange={set(['projects', i, 'status'])} max={60} />
              </div>
              <List label="Technologies" values={p.technologies} onChange={set(['projects', i, 'technologies'])} mode="commas" max={30} />
              <List label="Links" values={p.links} onChange={set(['projects', i, 'links'])} max={6} />
              <List label="Bullet points" values={p.bullets} onChange={set(['projects', i, 'bullets'])} max={15} />
            </fieldset>
          ))}
        </Section>
      )}

      <Section title="Skills">
        {(skills.groups || []).map((g, i) => (
          <fieldset key={i} className="ed__entry">
            <legend>{g.label}</legend>
            <Text label="Group name" value={g.label} onChange={set(['skills', 'groups', i, 'label'])} max={60} />
            <List label="Skills" values={g.items} onChange={set(['skills', 'groups', i, 'items'])} mode="commas" max={40} />
          </fieldset>
        ))}
        <List label="Technical skills" values={skills.technical} onChange={set(['skills', 'technical'])} mode="commas" max={60} />
        <List label="Tools" values={skills.tools} onChange={set(['skills', 'tools'])} mode="commas" max={60} />
        <List label="Soft skills" values={skills.soft} onChange={set(['skills', 'soft'])} mode="commas" max={30} />
      </Section>

      {content.education?.length > 0 && (
        <Section title="Education" count={content.education.length}>
          {content.education.map((e, i) => (
            <fieldset key={i} className="ed__entry">
              <legend>{e.degree || e.institution || `Entry ${i + 1}`}</legend>
              <div className="ed__row">
                <Text label="Degree" value={e.degree} onChange={set(['education', i, 'degree'])} max={150} />
                <Text label="Field" value={e.field} onChange={set(['education', i, 'field'])} max={150} />
              </div>
              <Text label="Institution" value={e.institution} onChange={set(['education', i, 'institution'])} max={200} />
              <div className="ed__row">
                <Text label="Start" value={e.startDate} onChange={set(['education', i, 'startDate'])} max={40} />
                <Text label="End" value={e.endDate} onChange={set(['education', i, 'endDate'])} max={40} />
                <Text label="Grade" value={e.grade} onChange={set(['education', i, 'grade'])} max={60} />
              </div>
              <List label="Other details" values={e.details} onChange={set(['education', i, 'details'])} max={6} />
            </fieldset>
          ))}
        </Section>
      )}

      {content.certifications?.length > 0 && (
        <Section title="Certifications" count={content.certifications.length}>
          {content.certifications.map((cert, i) => (
            <div key={i} className="ed__row">
              <Text label="Name" value={cert.name} onChange={set(['certifications', i, 'name'])} max={200} />
              <Text label="Issuer" value={cert.issuer} onChange={set(['certifications', i, 'issuer'])} max={150} />
              <Text label="Date" value={cert.date} onChange={set(['certifications', i, 'date'])} max={40} />
            </div>
          ))}
        </Section>
      )}

      <Section title="Achievements and languages">
        <List label="Achievements" values={content.achievements} onChange={set(['achievements'])} max={15} />
        <List label="Languages" values={content.languages} onChange={set(['languages'])} mode="commas" max={10} />
      </Section>

      {content.extraSections?.length > 0 && (
        <Section title="Other sections" count={content.extraSections.length}>
          {content.extraSections.map((s, i) => (
            <fieldset key={i} className="ed__entry">
              <legend>{s.title}</legend>
              <Text label="Heading" value={s.title} onChange={set(['extraSections', i, 'title'])} max={80} />
              <List label="Lines" values={s.lines} onChange={set(['extraSections', i, 'lines'])} max={20} />
            </fieldset>
          ))}
        </Section>
      )}
    </div>
  )
}
