import { Link } from 'react-router-dom'
import { AppHeader } from '../components/AppHeader'
import { Workspace } from '../components/Workspace'
import { useGuestTodos } from '../hooks/useGuestTodos'

export function GuestPage() {
  const { data, update, saveError } = useGuestTodos()

  return (
    <div className="page">
      <AppHeader name="Guest">
        <Link className="ghost-button" to="/">Home</Link>
      </AppHeader>
      <main>
        <h1>Your tasks</h1>
        <p className="hint">Saved in this browser only. <Link to="/signup">Create an account</Link> to sync a list across devices.</p>
        {saveError && <p className="banner" role="alert">{saveError}</p>}
        <Workspace data={data} update={update} />
      </main>
    </div>
  )
}
