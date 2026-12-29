import { useState } from 'react'
import { completionsByDay, listStats, summarize } from '../lib/stats'

const DAYS = 14

const shortDay = (date) => date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
const longDay = (date) =>
  date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })
const tasks = (count) => `${count} ${count === 1 ? 'task' : 'tasks'}`

function Chart({ days }) {
  const max = Math.max(1, ...days.map((day) => day.count))
  const total = days.reduce((sum, day) => sum + day.count, 0)
  const [active, setActive] = useState(null)
  const shown = active === null ? null : days[active]

  return (
    <figure className="chart">
      <figcaption>
        {shown
          ? `${longDay(shown.date)}: ${tasks(shown.count)}`
          : `${tasks(total)} completed in the last ${DAYS} days`}
      </figcaption>
      {/* The table below carries the same numbers for screen readers. */}
      <div className="bars" aria-hidden="true" onMouseLeave={() => setActive(null)}>
        {days.map((day, index) => (
          <div
            key={day.key}
            className="bar-slot"
            title={`${longDay(day.date)}: ${tasks(day.count)}`}
            onMouseEnter={() => setActive(index)}
          >
            {day.count > 0 && <span className="bar-value">{day.count}</span>}
            <span className="bar" style={{ height: `${(day.count / max) * 100}px` }} />
          </div>
        ))}
      </div>
      <div className="axis" aria-hidden="true">
        <span>{shortDay(days[0].date)}</span>
        <span>Today</span>
      </div>
      <details>
        <summary>Show as table</summary>
        <table>
          <thead>
            <tr><th scope="col">Day</th><th scope="col">Completed</th></tr>
          </thead>
          <tbody>
            {days.map((day) => (
              <tr key={day.key}><th scope="row">{longDay(day.date)}</th><td>{day.count}</td></tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  )
}

export function Progress({ data }) {
  const now = new Date()
  const summary = summarize(data.log, now)
  const rows = listStats(data, now)

  return (
    <div className="card">
      <dl className="tiles">
        <div><dt>Done today</dt><dd>{summary.today}</dd></div>
        <div><dt>Last 7 days</dt><dd>{summary.week}</dd></div>
        <div><dt>Day streak</dt><dd>{summary.streak}</dd></div>
      </dl>

      <h2>Completed over time</h2>
      <Chart days={completionsByDay(data.log, DAYS, now)} />

      <h2>By list</h2>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th scope="col">List</th>
              <th scope="col">Open</th>
              <th scope="col">Done</th>
              <th scope="col">Progress</th>
              <th scope="col">Last 7 days</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id ?? 'inbox'}>
                <th scope="row">{row.name}</th>
                <td>{row.open}</td>
                <td>{row.done}</td>
                <td>{row.percent === null ? '-' : `${row.percent}%`}</td>
                <td>{row.week}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="hint">
        Open, done and progress describe the tasks on each list now. The day counts also
        include finished tasks you have since cleared or deleted.
      </p>
    </div>
  )
}
