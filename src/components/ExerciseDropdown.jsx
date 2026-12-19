import { useState, useRef, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { upperBodyExercises, lowerBodyExercises, deskExercises } from '../exercises'
export default function ExerciseDropdown() {
  const [open, toggle] = useState('')
  const ref = useRef()
  const location = useLocation()
  useEffect(() => toggle(''), [location.key])
  useEffect(() => {
    if (!open) return
    const close = (e) => {
      if (e.key === 'Escape' || !ref.current.contains(e.target)) toggle('')
    }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', close)
    }
  }, [open])
  return (
    <div className="md:flex relative" ref={ref}>
      {['Exercises', 'Desk Exercises'].map((group) => (
        <div key={group}>
          <button
            className="w-full text-left p-3 text-sm font-medium text-gray-700 hover:bg-blue-50"
            aria-expanded={open === group}
            onClick={() => toggle(open === group ? '' : group)}
          >
            {group} ▾
          </button>
          {open === group && (
            <div className="md:absolute md:right-0 md:w-64 bg-white shadow-lg rounded-lg p-3 md:max-h-[80vh] overflow-y-auto">
              {(group === 'Exercises'
                ? [
                    ['Upper body', upperBodyExercises],
                    ['Lower body', lowerBodyExercises],
                  ]
                : [['Desk', deskExercises]]
              ).map(([label, items]) => (
                <div key={label}>
                  <h3 className="text-teal-700 text-xs uppercase font-bold p-2">{label}</h3>
                  {items.map(({ name, path }) => (
                    <Link
                      className="block p-2 hover:bg-blue-50"
                      onClick={() => toggle('')}
                      key={path}
                      to={path}
                    >
                      {name}
                    </Link>
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
