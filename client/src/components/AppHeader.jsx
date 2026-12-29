import { ThemeToggle } from './ThemeToggle'

export function AppHeader({ name, children }) {
  return (
    <header className="app-header">
      <ThemeToggle />
      <span className="username">{name}</span>
      {children}
    </header>
  )
}
