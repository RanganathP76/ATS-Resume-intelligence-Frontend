import { Link } from 'react-router-dom'
import './Button.css'

// One button for every action. Pass `to` for an in-app link, `href` for an outside link.
export default function Button({ to, href, variant = 'primary', size = 'md', className = '', children, ...rest }) {
  const classes = `button button--${variant} button--${size} ${className}`.trim()
  if (to) {
    return (
      <Link className={classes} to={to} {...rest}>
        {children}
      </Link>
    )
  }
  if (href) {
    return (
      <a className={classes} href={href} {...rest}>
        {children}
      </a>
    )
  }
  return (
    <button className={classes} type="button" {...rest}>
      {children}
    </button>
  )
}
