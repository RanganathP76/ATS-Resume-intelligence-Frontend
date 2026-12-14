import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Footer from './components/Footer.jsx'
import Header from './components/Header.jsx'
import ScrollManager from './components/ScrollManager.jsx'
import ComingSoon from './pages/ComingSoon.jsx'
import Home from './pages/Home.jsx'
import NotFound from './pages/NotFound.jsx'
import Processing from './pages/Processing.jsx'
import Start from './pages/Start.jsx'

const finalising = 'This page is being finalised and will be published before payments open.'

export default function App() {
  return (
    <BrowserRouter>
      <ScrollManager />
      <a className="skip-link" href="#main">
        Skip to the main content
      </a>
      <Header />
      <main id="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/start/:plan" element={<Start />} />
          <Route path="/processing/:sessionId" element={<Processing />} />
          <Route
            path="/report/:reference"
            element={
              <ComingSoon title="Your report">
                The report page is built in the next step. Your link is valid. Keep this address.
              </ComingSoon>
            }
          />
          <Route path="/privacy" element={<ComingSoon title="Privacy policy">{finalising}</ComingSoon>} />
          <Route path="/terms" element={<ComingSoon title="Terms of use">{finalising}</ComingSoon>} />
          <Route path="/refunds" element={<ComingSoon title="Refund policy">{finalising}</ComingSoon>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </BrowserRouter>
  )
}
