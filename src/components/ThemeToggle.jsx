import React from 'react'

export default function ThemeToggle() {
  const [mounted, setMounted] = React.useState(false)
  const [dark, setDark] = React.useState(false)

  React.useEffect(() => {
    const stored = localStorage.getItem('theme') === 'dark'
    setDark(stored)
    if (stored) document.documentElement.classList.add('dark')
    setMounted(true)
  }, [])

  const toggle = () => {
    const next = !dark
    setDark(next)
    if (next) {
      document.documentElement.classList.add('dark')
      localStorage.setItem('theme', 'dark')
    } else {
      document.documentElement.classList.remove('dark')
      localStorage.setItem('theme', 'light')
    }
  }

  if (!mounted) return null

  return (
    <button onClick={toggle} className="btn" title="Toggle theme">
      {dark ? 'Light Mode' : 'Dark Mode'}
    </button>
  )
}