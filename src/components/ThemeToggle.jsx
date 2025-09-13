import React from 'react'
import { Sun, Moon } from 'lucide-react'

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
    <button
      onClick={toggle}
      className="p-2 rounded-full bg-gray-200 dark:bg-gray-100 transition-colors"
      title="Toggle theme"
    >
      {dark ? <Sun size={20} className="text-blue-900" /> : <Moon size={20} className="text-gray-800" />}
    </button>
  )
}
