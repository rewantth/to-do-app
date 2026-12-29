import { useEffect, useState } from 'react'
import { addList, ALL, deleteList, newId, renameList } from '../lib/todos'
import { ListBar } from './ListBar'
import { Progress } from './Progress'
import { TodoList } from './TodoList'

export function Workspace({ data, update }) {
  const [screen, setScreen] = useState('tasks')
  const [view, setView] = useState(ALL)
  const [announcement, setAnnouncement] = useState('')

  // The selected list can disappear when another tab deletes it.
  const missing = view !== ALL && view !== null && !data.lists.some((list) => list._id === view)
  useEffect(() => {
    if (missing) setView(ALL)
  }, [missing])
  const shownView = missing ? ALL : view

  const create = (name) => {
    const id = newId()
    update((current) => addList(current, name, id))
    setView(id)
    setAnnouncement(`Created list ${name}`)
  }

  const rename = (list, name) => {
    update((current) => renameList(current, list._id, name))
    setAnnouncement(`Renamed list to ${name}`)
  }

  const remove = (list) => {
    update((current) => deleteList(current, list._id))
    setView(ALL)
    setAnnouncement(`Deleted list ${list.name}. Its tasks are in the Inbox.`)
  }

  return (
    <>
      <div className="chips screens" role="group" aria-label="View">
        {[['tasks', 'Tasks'], ['progress', 'Progress']].map(([id, label]) => (
          <button
            key={id}
            type="button"
            className="filter-button"
            aria-pressed={screen === id}
            onClick={() => setScreen(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {screen === 'tasks' ? (
        <>
          <ListBar
            lists={data.lists}
            todos={data.todos}
            view={shownView}
            onSelect={setView}
            onCreate={create}
            onRename={rename}
            onDelete={remove}
          />
          <TodoList data={data} update={update} view={shownView} announce={setAnnouncement} />
        </>
      ) : (
        <Progress data={data} />
      )}

      <p className="visually-hidden" role="status">{announcement}</p>
    </>
  )
}
