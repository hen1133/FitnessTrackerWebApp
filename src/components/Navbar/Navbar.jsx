import React, { useState, useEffect, useRef } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import ThemeToggle from '../ThemeToggle'
import logo from '../../assets/images/fitnessLogo.png'
import { useAuth } from '../../context/AuthContext'
import { Menu, X, ChevronDown, Loader2 } from 'lucide-react'
import axios from 'axios'
import LoadingOverlay from '../LoadingOverlay/LoadingOverlay'
// import LoadingOverlay from './../LoadingOverlay/LoadingOverlay';

const nav = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/workouts', label: 'Workouts' },
  { to: '/health', label: 'Health' },
  { to: '/goals', label: 'Goals' },
  { to: '/nutriation', label: 'Nutrition' },
  { to: '/community', label: 'Community' },
]

export default function Navbar() {
  const { isLoggedIn, logout, token } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [profilePic, setProfilePic] = useState(null)
  const [avatarOpen, setAvatarOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const avatarRef = useRef()

  // Fetch profile picture
  useEffect(() => {
    const fetchProfilePic = async () => {
      if (!isLoggedIn || !token) return
      try {
        const response = await axios.get("http://localhost:8080/profile", {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        })
        if (response.data.profilePic) {
          const picResponse = await axios.get(`http://localhost:8080${response.data.profilePic}`, {
            headers: { Authorization: `Bearer ${token}` },
            responseType: "blob",
            withCredentials: true,
          })
          const imgUrl = URL.createObjectURL(picResponse.data)
          setProfilePic(imgUrl)
        }
      } catch (err) {
        console.error("Failed to load profile pic:", err)
      }
    }

    fetchProfilePic()
  }, [isLoggedIn, token])

  // Close avatar dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (avatarRef.current && !avatarRef.current.contains(e.target)) {
        setAvatarOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  async function handleLogout() {
    setLoggingOut(true)
    try {
      await new Promise((r) => setTimeout(r, 1000)) // simulate delay
      logout()
      navigate('/login')
    } catch (err) {
      console.error("Logout error:", err)
    } finally {
      setLoggingOut(false)
      setMenuOpen(false)
      setAvatarOpen(false)
    }
  }

  return (
    <div>
      <LoadingOverlay show={loggingOut} text="Logging Out..." />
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

              {/* Avatar with dropdown */}
              <div className="relative" ref={avatarRef}>
                <button 
                  className="flex items-center gap-1 focus:outline-none"
                  onClick={() => setAvatarOpen(!avatarOpen)}
                >
                  {profilePic ? (
                    <img
                      src={profilePic}
                      alt="Profile"
                      className="w-8 h-8 rounded-full object-cover border border-black/10 dark:border-white/20"
                    />
                  ) : (
                    <div className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-200 text-gray-500 border border-black/10 dark:border-white/20">
                      ?
                    </div>
                  )}
                  <ChevronDown size={16} />
                </button>

                {avatarOpen && (
                  <div className="absolute right-0 mt-2 w-36 bg-white dark:bg-primaryDark border border-black/10 dark:border-white/20 rounded-xl shadow-lg py-1 z-50">
                    <Link 
                      to="/settings"
                      className="block px-4 py-2 hover:bg-skyBrand/10 dark:hover:bg-skyBrand/20"
                      onClick={() => setAvatarOpen(false)}
                    >
                      Settings
                    </Link>
                    <button
                      className="w-full text-left px-4 py-2 hover:bg-skyBrand/10 dark:hover:bg-skyBrand/20 rounded-b-xl"
                      onClick={handleLogout}
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <NavLink to="/login">Login</NavLink>
              <NavLink to="/register">Register</NavLink>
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

      {/* Mobile Navigation */}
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

              {/* Separate rows for Settings and Logout */}
              <Link
                to="/settings"
                className="block px-3 py-2 rounded-lg font-medium hover:bg-skyBrand/10 dark:hover:bg-skyBrand/20"
                onClick={() => setMenuOpen(false)}
              >
                Settings
              </Link>
              <button
                className="block w-full text-left px-3 py-2 rounded-lg font-medium hover:bg-skyBrand/10 dark:hover:bg-skyBrand/20"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" onClick={() => setMenuOpen(false)}>Login</NavLink>
              <NavLink to="/register" onClick={() => setMenuOpen(false)}>Register</NavLink>
            </>
          )}
        </div>
      )}
    </header>
    </div>
  )
}
