import './Steps.css'

const STEPS = [
  {
    title: 'Upload',
    text: 'Add your resume as a PDF, a Word file or a clear photo, and then paste the job description you are aiming for, or tell us the role.',
  },
  {
    title: 'Pay',
    text: 'Pay securely with Razorpay. We start only after the payment is confirmed. Plans 1 and 2 need no account.',
  },
  {
    title: 'Read your report',
    text: 'Your report opens in the browser in about a minute, and you can download it as a PDF.',
  },
]

export default function Steps() {
  return (
    <ol className="steps">
      {STEPS.map((step, index) => (
        <li className="steps__item" key={step.title}>
          <span className="steps__number" aria-hidden="true">
            {index + 1}
          </span>
          <h3>{step.title}</h3>
          <p>{step.text}</p>
        </li>
      ))}
    </ol>
  )
}
