import Button from '../components/Button.jsx'
import useDocumentTitle from '../lib/useDocumentTitle.js'

export default function NotFound() {
  useDocumentTitle('Page not found')
  return (
    <section className="section">
      <div className="container">
        <h1>We can&apos;t find that page</h1>
        <p className="muted">The link may be old or mistyped. Start again from the home page.</p>
        <Button to="/">Go to the home page</Button>
      </div>
    </section>
  )
}
