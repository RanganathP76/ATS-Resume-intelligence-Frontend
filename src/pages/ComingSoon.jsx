import Button from '../components/Button.jsx'
import useDocumentTitle from '../lib/useDocumentTitle.js'
import './ComingSoon.css'

// A stand-in for pages that are built in a later step.
export default function ComingSoon({ title, children }) {
  useDocumentTitle(title)
  return (
    <section className="section">
      <div className="container coming">
        <h1>{title}</h1>
        <p>{children}</p>
        <Button to="/" variant="quiet">
          Back to the home page
        </Button>
      </div>
    </section>
  )
}
