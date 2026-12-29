import { useContext } from 'react'
import { AppHeader } from '../components/AppHeader'
import { LogoutIcon } from '../components/icons'
import { Workspace } from '../components/Workspace'
import { AuthContext } from '../context/auth'
import { useAccountTodos } from '../hooks/useAccountTodos'

export function AccountPage() {
  const { user, token, logout } = useContext(AuthContext)
  const { data, update, status, reload, saveError, retrySave } = useAccountTodos(token, logout)

  return (
    <div className="page">
      <AppHeader name={`${user.firstname} ${user.lastname}`}>
        <button type="button" className="ghost-button" onClick={logout}>
          <LogoutIcon />
          <span className="button-label">Log out</span>
        </button>
      </AppHeader>
      <main>
        <h1>{user.firstname}&apos;s tasks</h1>
        {saveError && (
          <div className="banner" role="alert">
            <span>{saveError}</span>
            <button type="button" className="ghost-button" onClick={retrySave}>Retry</button>
          </div>
        )}
        {status === 'loading' && <p role="status">Loading your tasks...</p>}
        {status === 'error' && (
          <div className="banner" role="alert">
            <span>Could not load your tasks.</span>
            <button type="button" className="ghost-button" onClick={reload}>Try again</button>
          </div>
        )}
        {status === 'ready' && <Workspace data={data} update={update} />}
      </main>
    </div>
  )
}
