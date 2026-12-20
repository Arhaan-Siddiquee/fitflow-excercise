import { NavLink, Link, useLocation } from 'react-router-dom'
import { useEffect, useState, useRef } from 'react'
import { UserRound, Menu, X } from 'lucide-react'
import ExerciseDropdown from './ExerciseDropdown'
import logo from '../assets/flow.svg'

export default function Navbar() {
  const { key } = useLocation()
  const [open, set] = useState(false)
  const nav = useRef()
  useEffect(() => set(false), [key])
  useEffect(() => {
    function close(e) {
      if (e.key === 'Escape' || !nav.current.contains(e.target)) set(false)
    }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', close)
    }
  }, [])
  return (
    <header className="topbar" ref={nav}>
      <div>
        <Link className="brand" to="/">
          <img alt="" width="36" src={logo} />
          FitFlow
        </Link>
        <nav
          className={open ? 'links opened' : 'links'}
          id="navigation"
          onClick={(e) => {
            if (e.target.closest('a')) set(false)
          }}
        >
          <NavLink to="/">Home</NavLink>
          <NavLink to="/dashboard">Dashboard</NavLink>
          <ExerciseDropdown />
          <NavLink to="/tutorials">Tutorials</NavLink>
          <NavLink to="/diet-plan">Nutrition</NavLink>
        </nav>
        <NavLink className="profile-link" to="/profile">
          <UserRound size={16} />
          Profile
        </NavLink>
        <button
          className="toggle"
          aria-label="Menu"
          aria-controls="navigation"
          aria-expanded={open}
          onClick={() => set(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  )
}
