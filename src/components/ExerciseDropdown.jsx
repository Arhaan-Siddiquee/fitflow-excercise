import { ChevronDown } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { upperBodyExercises, lowerBodyExercises, deskExercises } from '../exercises'
export default function ExerciseDropdown() {
  const [open, toggle] = useState(false)
  const ref = useRef()
  const location = useLocation()
  useEffect(() => toggle(false), [location.key])
  useEffect(() => {
    if (!open) return
    const close = (e) => {
      if (e.key === 'Escape' || !ref.current.contains(e.target)) toggle(false)
    }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', close)
    }
  }, [open])
  return (
    <div ref={ref} className="relative">
      <button
        aria-expanded={!!open}
        className={/^\/(workout|upper-body|lower-body|desk)/.test(location.pathname) ? 'active' : ''}
        onClick={() => toggle(!open)}
      >
        Workouts <ChevronDown size={14} />
      </button>
      {open && (
        <div className="workouts">
          {[
            ['Upper body', upperBodyExercises],
            ['Lower body', lowerBodyExercises],
            ['Desk exercises', deskExercises],
          ].map(([label, items]) => (
            <div key={label}>
              <h3 className="micro">{label}</h3>
              {items.map(({ name, path }) => (
                <Link key={path} to={path} onClick={() => toggle(false)}>
                  {name}
                </Link>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
