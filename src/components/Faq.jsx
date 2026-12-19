import './Faq.css'

const ITEMS = [
  {
    question: 'Is this the score a company’s ATS will give me?',
    answer:
      'No. Companies use different systems, and none of them publish how they score. Our scores are our own assessment of how well your resume matches the job description (or the typical expectations for a role) and how easily software can read it.',
  },
  {
    question: 'Will this get me a job or an interview?',
    answer:
      'We cannot promise that, and nobody honestly can. The report shows what to fix. What happens after you apply is up to the employer.',
  },
  {
    question: 'What happens to my resume?',
    answer:
      'For plans 1 and 2, your file is deleted as soon as the analysis finishes. Your report stays online for 30 days so you can return to it. For plan 3, we keep your resume so the team can work on your case, until you ask us to delete it.',
  },
  {
    question: 'Which files can I upload?',
    answer:
      'PDF, Word (.docx), plain text, or a clear photo of your resume as JPG or PNG. The file can be up to 5 MB. If a file cannot be read, we say so before you pay.',
  },
]

export default function Faq() {
  return (
    <div className="faq">
      {ITEMS.map((item) => (
        <details className="faq__item" key={item.question}>
          <summary>{item.question}</summary>
          <p>{item.answer}</p>
        </details>
      ))}
    </div>
  )
}
