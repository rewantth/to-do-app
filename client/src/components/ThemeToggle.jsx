import { useContext } from 'react'
import { ThemeContext } from '../context/theme'
import { MoonIcon, SunIcon } from './icons'

export function ThemeToggle({ className = 'ghost-button' }) {
  const { darkmode, toggleDarkmode } = useContext(ThemeContext)
  return (
    <button type="button" className={className} aria-pressed={darkmode} onClick={toggleDarkmode}>
      {darkmode ? <SunIcon /> : <MoonIcon />}
      <span className="button-label">Dark mode</span>
    </button>
  )
}
