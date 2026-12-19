import { useState } from 'react'
import { useData, useOnline } from '../useData'
import { update, remove } from '../storage'
import { exercisesMapping } from '../tutorials'
const catalog = Object.entries(exercisesMapping).flatMap(([group, items]) =>
  items.map((item) => ({ ...item, group })),
)
const bodyUrl = 'https://maya-gans.shinyapps.io/human_body_app/'
const bodyPartIcons = {
  stomach: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className="h-5 w-5 mr-2"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M16 12a4 4 0 10-8 0 4 4 0 008 0z" />
    </svg>
  ),
  foot: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className="h-5 w-5 mr-2"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
    </svg>
  ),
  leg: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className="h-5 w-5 mr-2"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 10l7-7m0 0l7 7m-7-7v18" />
    </svg>
  ),
  chest: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className="h-5 w-5 mr-2"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
    </svg>
  ),
  head: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className="h-5 w-5 mr-2"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <circle cx="12" cy="12" r="10"></circle>
      <line x1="12" y1="8" x2="12" y2="12"></line>
      <line x1="12" y1="16" x2="12.01" y2="16"></line>
    </svg>
  ),
  shoulder: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className="h-5 w-5 mr-2"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
      />
    </svg>
  ),
  arm: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className="h-5 w-5 mr-2"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16m-7 6h7" />
    </svg>
  ),
}

export default function PersonalizedExercise() {
  const { favourites } = useData()
  const online = useOnline()
  const [selectedBodyPart, select] = useState('')
  const [query, search] = useState('')
  const [saved, filter] = useState(false)
  const [level, difficulty] = useState('')
  const [video, play] = useState('')
  const [body, show] = useState(false)
  const handleBodyPartClick = (g) => select(g === selectedBodyPart ? '' : g)
  const exercises = catalog.filter(
    (e) =>
      (!selectedBodyPart || e.group === selectedBodyPart) &&
      (!saved || favourites[e.name]) &&
      (!level || e.level === level) &&
      [e.name, e.muscle, e.group, e.equipment].join(' ').toLowerCase().includes(query.trim().toLowerCase()),
  )
  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Header with gradient background */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 py-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-extrabold text-white sm:text-4xl">
            FitFlow <span className="text-indigo-200">Personalized</span>
          </h1>
          <p className="mt-2 text-indigo-100 max-w-3xl">
            Customize your fitness journey with exercises tailored to your body&apos;s needs.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="p-6 md:p-8 lg:p-10">
            <div className="flex flex-col md:flex-row md:space-x-8">
              {/* Left Section with 3D Model */}
              <div className="order-last md:order-first w-full md:w-2/5 lg:w-1/3 mb-8 md:mb-0">
                <div className="bg-gray-50 rounded-xl p-4">
                  {online ? (
                    <>
                      <button className="text-indigo-700 font-medium" onClick={() => show(!body)}>
                        {body ? 'Close' : 'Load'} interactive body map
                      </button>
                      {body && (
                        <>
                          <iframe title="Human Body App" className="w-full h-96" src={bodyUrl} />
                          <a className="underline" href={bodyUrl} target="_blank" rel="noreferrer">
                            Open separately
                          </a>
                        </>
                      )}
                    </>
                  ) : (
                    <p>Body map offline. Use the muscle filters.</p>
                  )}
                </div>
                {/* Instructions panel */}
                <div className="mt-6 bg-indigo-50 rounded-xl p-4">
                  <h3 className="font-medium text-indigo-800 flex items-center">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5 mr-2"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                        clipRule="evenodd"
                      />
                    </svg>
                    How to Use
                  </h3>
                  <ul className="mt-2 text-sm text-indigo-700 space-y-1">
                    <li className="flex items-center">
                      <svg className="h-4 w-4 mr-1 text-indigo-500" fill="currentColor" viewBox="0 0 20 20">
                        <path
                          fillRule="evenodd"
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                          clipRule="evenodd"
                        ></path>
                      </svg>
                      Select a body part from the categories
                    </li>
                    <li className="flex items-center">
                      <svg className="h-4 w-4 mr-1 text-indigo-500" fill="currentColor" viewBox="0 0 20 20">
                        <path
                          fillRule="evenodd"
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                          clipRule="evenodd"
                        ></path>
                      </svg>
                      Browse recommended exercises
                    </li>
                    <li className="flex items-center">
                      <svg className="h-4 w-4 mr-1 text-indigo-500" fill="currentColor" viewBox="0 0 20 20">
                        <path
                          fillRule="evenodd"
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                          clipRule="evenodd"
                        ></path>
                      </svg>
                      Watch video tutorials for proper form
                    </li>
                  </ul>
                </div>
              </div>

              {/* Right Section with Exercise Content */}
              <div className="w-full md:w-3/5 lg:w-2/3">
                {/* Title */}
                <div className="mb-8">
                  <h2 className="text-2xl font-bold text-gray-900">
                    Choose Your <span className="text-indigo-600">Target Area</span>
                  </h2>
                  <p className="mt-2 text-gray-600">
                    Select a body part to view personalized exercises just for you.
                  </p>
                </div>

                {/* Body Part Selection */}
                <div className="mb-8">
                  <div className="flex flex-wrap gap-3">
                    {Object.keys(exercisesMapping).map((bodyPart) => (
                      <button
                        key={bodyPart}
                        onClick={() => handleBodyPartClick(bodyPart)}
                        className={`flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-all duration-300 ${
                          selectedBodyPart === bodyPart
                            ? 'bg-indigo-600 text-white shadow-md'
                            : 'bg-white text-gray-700 border border-gray-200 hover:bg-indigo-50 hover:border-indigo-300'
                        }`}
                      >
                        {bodyPartIcons[bodyPart]}
                        {bodyPart.charAt(0).toUpperCase() + bodyPart.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 mb-4 items-center">
                  <input
                    className="border rounded-lg p-2 min-w-0 flex-1"
                    type="search"
                    aria-label="Search exercises"
                    placeholder="Exercise, muscle or equipment"
                    value={query}
                    onChange={(e) => search(e.target.value)}
                  />
                  <select
                    aria-label="Difficulty"
                    className="border rounded-lg p-2"
                    value={level}
                    onChange={(e) => difficulty(e.target.value)}
                  >
                    <option value="">All levels</option>
                    <option>Beginner</option>
                    <option>Intermediate</option>
                  </select>
                  <label>
                    <input type="checkbox" checked={saved} onChange={(e) => filter(e.target.checked)} />{' '}
                    Favourites
                  </label>
                  <button
                    className="text-indigo-700"
                    onClick={() => {
                      select('')
                      filter(false)
                      search('')
                      difficulty('')
                    }}
                  >
                    Clear filters
                  </button>
                </div>
                <p role="status" className="mb-4">
                  {exercises.length ? exercises.length + ' exercises' : 'No matches. Try clearing filters.'}
                </p>
                <div className="grid lg:grid-cols-2 gap-5">
                  {exercises.map((e) => (
                    <article key={e.name} className="border rounded-xl p-4 shadow-sm">
                      <div className="flex justify-between items-start gap-3">
                        <h3 className="text-lg font-bold">{e.name}</h3>
                        <button
                          className="text-indigo-700 font-semibold"
                          aria-pressed={!!favourites[e.name]}
                          onClick={() =>
                            favourites[e.name]
                              ? remove('favourites', e.name)
                              : update('favourites', (all) => ({ ...all, [e.name]: true }))
                          }
                        >
                          {favourites[e.name] ? 'Saved' : 'Save'}
                        </button>
                      </div>
                      <p className="text-indigo-700 my-2 text-sm">
                        {e.muscle} · {e.level}
                      </p>
                      <p>{e.description}</p>
                      <p className="my-3 text-sm text-gray-600">Equipment · {e.equipment}</p>
                      {online ? (
                        <>
                          <button
                            className="text-indigo-700"
                            onClick={() => play(video === e.name ? '' : e.name)}
                          >
                            {video === e.name ? 'Close video' : 'Watch video'}
                          </button>
                          {video === e.name && (
                            <>
                              <iframe
                                className="aspect-video w-full"
                                src={e.videoUrl}
                                title={e.name}
                                allowFullScreen
                              />
                              <a
                                className="underline text-sm"
                                href={e.videoUrl.replace('/embed/', '/watch?v=')}
                                target="_blank"
                                rel="noreferrer"
                              >
                                Video unavailable? Open YouTube
                              </a>
                            </>
                          )}
                        </>
                      ) : (
                        <p>Video offline · follow the written steps above.</p>
                      )}
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
