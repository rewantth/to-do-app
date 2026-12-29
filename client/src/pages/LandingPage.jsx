import { Link } from 'react-router-dom'
import { ThemeToggle } from '../components/ThemeToggle'

export function LandingPage() {
  return (
    <div className="page landing">
      <main>
        <h1>Hello there, welcome to this <span className="accent-text">Todo Application</span></h1>
        <p className="subheading">Sort tasks into lists and see what you get done.</p>
        <nav className="button-row" aria-label="Get started">
          <Link className="main-button" to="/login">Log in</Link>
          <Link className="main-button" to="/signup">Sign up</Link>
          <Link className="ghost-button outlined" to="/guest">Use without an account</Link>
          <ThemeToggle className="ghost-button outlined" />
        </nav>
        <h2>How it works</h2>
        <ul className="features">
          <li>Group tasks into lists such as work, home or shopping.</li>
          <li>See progress for each list, what you finished over the last 14 days and your current streak.</li>
          <li>Use it with a mouse, touch screen or keyboard.</li>
          <li>As a guest, everything stays in this browser. With an account, it is stored on the server.</li>
        </ul>
      </main>
    </div>
  )
}
