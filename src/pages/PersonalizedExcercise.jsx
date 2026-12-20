import { useSearchParams } from 'react-router-dom'
import portrait from '../assets/body.webp'
import { Bookmark, CirclePlay } from 'lucide-react'
import { useState } from 'react'
import { useData, useOnline } from '../useData'
import { update, remove } from '../storage'
import { exercisesMapping } from '../tutorials'
const catalog = Object.entries(exercisesMapping).flatMap(([group, items]) =>
  items.map((item) => ({ ...item, group })),
)

// Coordinates in the original portrait's 1024 x 1536 viewBox.
const zones = {
  head: ['M461 215L463 166Q411 15 512 11Q613 15 561 166L563 215L512 265Z'],
  shoulder: ['M431 245Q278 254 302 392L363 350Z', 'M593 245Q746 254 722 392L661 350Z'],
  chest: ['M422 270Q512 286 602 270L657 351Q630 421 512 389Q394 421 367 351Z'],
  stomach: ['M390 396Q512 415 634 396Q611 505 629 614Q512 650 395 614Q413 505 390 396Z'],
  arm: ['M302 392L370 352Q375 430 316 524L242 691L215 831L159 822L146 744L196 680Q233 539 273 488Z',
    'M722 392L654 352Q649 430 708 524L782 691L809 831L865 822L878 744L828 680Q791 539 751 488Z'],
  leg: ['M393 620Q512 654 631 620Q699 841 646 1042Q695 1115 644 1350H603Q597 1253 568 1162L571 1043L512 812L453 1043L456 1162Q427 1253 421 1350H380Q329 1115 378 1042Q325 841 393 620Z'],
  foot: ['M380 1350H421L413 1461Q398 1502 322 1473Z', 'M644 1350H603L611 1461Q626 1502 702 1473Z'],
}
export default function PersonalizedExercise() {
  const { favourites } = useData()
  const online = useOnline()
  const [params, setParams] = useSearchParams()
  const area = params.get('area')
  const selectedBodyPart = Object.hasOwn(zones, area) ? area : ''
  const select = (g) => setParams(g ? { area: g } : {}, { replace: true })
  const [query, search] = useState('')
  const [saved, filter] = useState(false)
  const [level, difficulty] = useState('')
  const [video, play] = useState('')
  const [hover, point] = useState('')
  const handleBodyPartClick = (g) => select(g === selectedBodyPart ? '' : g)
  const exercises = catalog.filter(
    (e) =>
      (!selectedBodyPart || e.group === selectedBodyPart) &&
      (!saved || favourites[e.name]) &&
      (!level || e.level === level) &&
      [e.name, e.muscle, e.group, e.equipment].join(' ').toLowerCase().includes(query.trim().toLowerCase()),
  )
  return (
    <div className="library">
      <aside className="atlas">
        <div className="micro">Body map</div>
        <div className="portrait">
          <img src={portrait} alt="Front view of the body" />
          <svg viewBox="0 0 1024 1536" aria-hidden="true">
            {Object.entries(zones).map(([name, paths]) => (
              <path
                key={name}
                d={paths.join(' ')}
                className={hover === name || selectedBodyPart === name ? 'lit' : ''}
                onMouseEnter={() => point(name)}
                onMouseLeave={() => point('')}
                onClick={() => handleBodyPartClick(name)}
              />
            ))}
          </svg>
          {Object.keys(zones).map((name) => (
            <button
              key={name}
              className={'tag ' + name}
              aria-pressed={selectedBodyPart === name}
              onMouseEnter={() => point(name)}
              onMouseLeave={() => point('')}
              onClick={() => handleBodyPartClick(name)}
            >
              {name}
            </button>
          ))}
        </div>
      </aside>
      <section>
        <div className="micro">Exercise tutorials</div>
        <h1>Choose your target area</h1>
        <p>Tap the body map or pick an area to find exercises.</p>
        <div className="chips">
          <button aria-pressed={!selectedBodyPart} onClick={() => select('')}>
            All areas
          </button>
          {Object.keys(exercisesMapping).map((name) => (
            <button
              key={name}
              aria-pressed={selectedBodyPart === name}
              onClick={() => handleBodyPartClick(name)}
            >
              {name}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-3 mb-4 items-center">
          <input
            className="border rounded-lg p-2 min-w-[min(100%,210px)] flex-1"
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
            <input type="checkbox" checked={saved} onChange={(e) => filter(e.target.checked)} /> Favourites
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
            <article key={e.name} className="border rounded-xl p-5 shadow-sm">
              <div className="flex justify-between items-start gap-3">
                <h3 className="text-lg font-bold">{e.name}</h3>
                <button
                  className="save"
                  aria-pressed={!!favourites[e.name]}
                  onClick={() =>
                    favourites[e.name]
                      ? remove('favourites', e.name)
                      : update('favourites', (all) => ({ ...all, [e.name]: true }))
                  }
                >
                  <Bookmark size={16} fill={favourites[e.name] ? 'currentColor' : 'none'} />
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
                  <button className="text-indigo-700" onClick={() => play(video === e.name ? '' : e.name)}>
                    <CirclePlay size={17} />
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
      </section>
    </div>
  )
}
