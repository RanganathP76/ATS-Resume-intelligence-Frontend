import { Link } from 'react-router-dom'
import { useSettings } from '../settings/SettingsContext.jsx'
import Button from './Button.jsx'
import './Header.css'

function Logo() {
  return (
    <svg className="header__logo" viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="7" fill="#0F1F3D" />
      <rect x="8" y="6" width="16" height="20" rx="2" fill="#fff" />
      <rect x="11" y="11" width="10" height="4" rx="1" fill="#FFE066" />
      <rect x="11" y="18" width="10" height="2" rx="1" fill="#0F1F3D" />
      <rect x="11" y="22" width="6" height="2" rx="1" fill="#0F1F3D" />
    </svg>
  )
}

export default function Header() {
  const { brandName } = useSettings()
  return (
    <header className="header">
      <div className="container header__bar">
        <Link className="header__brand" to="/">
          <Logo />
          <span>{brandName}</span>
        </Link>
        <nav className="header__nav" aria-label="Main">
          <Link to={{ pathname: '/', hash: '#how' }}>How it works</Link>
          <Link to={{ pathname: '/', hash: '#plans' }}>Plans</Link>
          <Link to={{ pathname: '/', hash: '#faq' }}>Questions</Link>
        </nav>
        <Button to="/start/plan-1" size="sm">
          Get my report
        </Button>
      </div>
    </header>
  )
}
