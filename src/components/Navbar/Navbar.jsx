import React, { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import ThemeToggle from '../ThemeToggle'
import logo from '../../assets/images/fitnessLogo.png'
import { useAuth } from '../../context/AuthContext'
import { Menu, X } from 'lucide-react' 

const nav = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/workouts', label: 'Workouts' },
  { to: '/health', label: 'Health' },
  { to: '/goals', label: 'Goals' },
  { to: '/community', label: 'Community' },
  { to: '/settings', label: 'Settings' },
]

export default function Navbar() {
  const { isLoggedIn, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  function handleLogout() {
    logout()
    navigate('/login')
    setMenuOpen(false)
  }

  return (
    <header className="sticky top-0 z-40 bg-beige/80 dark:bg-primaryDark/80 backdrop-blur border-b border-black/10 dark:border-white/10">
      <div className="container mx-auto max-w-6xl w-full flex items-center justify-between px-4 py-3">
        
        {/* Logo */}
        {isLoggedIn ? (
          <Link to="/dashboard" className="flex items-center gap-3">
            <img 
              src={logo} 
              alt="Fitness Tracker" 
              className="h-8 w-auto dark:brightness-0 dark:invert" 
            />
          </Link>
        ) : (
          <div className="flex items-center gap-3 cursor-default">
            <img 
              src={logo} 
              alt="Fitness Tracker" 
              className="h-8 w-auto dark:brightness-0 dark:invert " 
            />
          </div>
        )}

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-4">
          {isLoggedIn ? (
            <>
              {nav.map(n => (
                <NavLink 
                  key={n.to} 
                  to={n.to} 
                  className={({isActive}) => 
                    'px-3 py-2 rounded-xl font-medium transition ' +
                    (isActive 
                      ? 'bg-skyBrand/20 text-primaryDark dark:text-skyBrand' 
                      : 'hover:bg-skyBrand/10')
                  }
                >
                  {n.label}
                </NavLink>
              ))}
              <button onClick={handleLogout} className="btn-outline">
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className="">Login</NavLink>
              <NavLink to="/register" className="">Register</NavLink>
            </>
          )}
        </nav>

        {/* Theme Toggle + Mobile Menu Button */}
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button 
            className="md:hidden p-2 rounded-lg hover:bg-skyBrand/10"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation (Slide Down) */}
      {menuOpen && (
        <div className="md:hidden bg-beige dark:bg-primaryDark border-t border-black/10 dark:border-white/10 px-4 py-3 space-y-2">
          {isLoggedIn ? (
            <>
              {nav.map(n => (
                <NavLink 
                  key={n.to} 
                  to={n.to} 
                  onClick={() => setMenuOpen(false)}
                  className={({isActive}) => 
                    'block px-3 py-2 rounded-lg font-medium transition ' +
                    (isActive 
                      ? 'bg-skyBrand/20 text-primaryDark dark:text-skyBrand' 
                      : 'hover:bg-skyBrand/10')
                  }
                >
                  {n.label}
                </NavLink>
              ))}
              <button 
                onClick={handleLogout} 
                className="w-full text-left px-3 py-2 rounded-lg font-medium hover:bg-skyBrand/10"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink 
                to="/login" 
                onClick={() => setMenuOpen(false)} 
                className="block px-3 py-2 rounded-lg font-medium hover:bg-skyBrand/10"
              >
                Login
              </NavLink>
              <NavLink 
                to="/register" 
                onClick={() => setMenuOpen(false)} 
                className="block px-3 py-2 rounded-lg font-medium hover:bg-skyBrand/10"
              >
                Register
              </NavLink>
            </>
          )}
        </div>
      )}
    </header>
  )
}
