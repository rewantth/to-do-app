import { createContext, useLayoutEffect, useState } from 'react'

export const ThemeContext = createContext(null)

const KEY = 'darkmode'

function initialDarkmode() {
  try {
    const stored = localStorage.getItem(KEY)
    if (stored === 'true' || stored === 'false') return stored === 'true'
  } catch {
    // Storage can be blocked; fall through to the system preference.
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false
}

export function ThemeProvider({ children }) {
  const [darkmode, setDarkmode] = useState(initialDarkmode)

  useLayoutEffect(() => {
    document.documentElement.classList.toggle('darkmode', darkmode)
  }, [darkmode])

  const toggleDarkmode = () => {
    setDarkmode(!darkmode)
    try {
      localStorage.setItem(KEY, String(!darkmode))
    } catch {
      // The theme still changes, it just is not remembered.
    }
  }

  return (
    <ThemeContext.Provider value={{ darkmode, toggleDarkmode }}>
      {children}
    </ThemeContext.Provider>
  )
}
