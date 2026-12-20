import { ScanLine } from 'lucide-react'
import PropTypes from 'prop-types'
import { useRef, useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { useTracker } from '../useTracker'
import { day, update } from '../storage'
import { useOnline } from '../useData'

export default function ExerciseTracker({ config }) {
  const { title, goal, gif, tips, guide } = config
  const [count, setCount] = useState(0),
    [feedback, setFeedback] = useState('')
  const [legacy, choose] = useState(false),
    [saving, busy] = useState(false)
  const online = useOnline()
  const movement = useRef(),
    elapsed = useRef(0),
    since = useRef(),
    record = useRef()
  const begin = useCallback(() => {
    record.current ??= {
      id: crypto.randomUUID(),
      title: legacy ? title + ' (original squat counter)' : title,
      date: day(),
      started: Date.now(),
    }
    since.current ??= performance.now()
  }, [legacy, title])
  function freeze() {
    if (since.current != null) elapsed.current += performance.now() - since.current
    since.current = null
  }
  function process(pose) {
    if (!pose) return setFeedback(config.noPose)
    movement.current.count(pose)
    movement.current.draw(pose)
  }
  const { video, canvas, phase, info, choice, choose: camera, devices, start, stop } = useTracker(process)
  const active = phase === 'running',
    loading = phase === 'loading'
  useEffect(() => {
    if (active) begin()
    return freeze
  }, [active, begin])
  function run() {
    const factory = legacy ? config.original : config.create
    freeze()
    if (!movement.current)
      movement.current = factory({
        ...config,
        canvasRef: canvas,
        rep: () => setCount((n) => n + 1),
        setFeedback,
      })
    setFeedback('')
    start()
  }
  function finish() {
    freeze()
    stop()
    movement.current = null
    if (!count) {
      record.current = null
      elapsed.current = 0
    }
  }
  function reset() {
    finish()
    record.current = null
    elapsed.current = 0
    setCount(0)
    setFeedback('')
  }
  async function save() {
    if (!count || saving) return
    busy(true)
    finish()
    const entry = { ...record.current, reps: count, seconds: Math.round(elapsed.current / 1000) }
    if (await update('workouts', (items) => ({ ...items, [entry.id]: entry }))) {
      reset()
      setFeedback('Workout saved on this browser.')
    } else setFeedback('Save failed. Your count is still here. Retry saving.')
    busy(false)
  }
  return (
    <div className="min-h-screen bg-gray-900 text-white p-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-wrap justify-between items-center mb-6 gap-3">
          <h1>{title} Trainer</h1>
          <Link to="/dashboard" className="bg-gray-800 px-4 py-2 rounded-lg">
            Dashboard
          </Link>
        </div>
        <div className="grid lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 lg:col-start-2 lg:row-start-1 bg-gray-800 rounded-xl p-4 self-start">
            <div className="relative aspect-[4/3] max-h-[60vh] mx-auto bg-black overflow-hidden rounded-lg">
              <video
                ref={video}
                muted
                playsInline
                className="absolute inset-0 w-full h-full object-contain"
              />
              <canvas ref={canvas} className="absolute inset-0 w-full h-full object-contain" />
              <div className="absolute top-2 right-2 rounded bg-black/70 text-xl p-2">{count} reps</div>
              {!active && (
                <div className="camera-idle absolute inset-0 grid place-content-center justify-items-center gap-4 text-slate-300">
                  <ScanLine size={52} strokeWidth={1} />
                  {loading ? 'Starting…' : phase === 'paused' ? 'Paused' : 'Camera off'}
                </div>
              )}
            </div>
            <p role="status" className="my-2 text-teal-300">
              {feedback}
            </p>
            <div className="text-sm">
              {online ? 'Online' : 'Offline'} ·{' '}
              {info || 'MoveNet checks local storage on start. First use requires internet.'}
            </div>
          </div>
          <fieldset disabled={saving} className="min-w-0 bg-gray-800 rounded-xl p-4 space-y-3">
            <h2 className="text-xl font-bold">Your Workout</h2>
            <p>
              Completed <strong className="text-indigo-300">{count}</strong> / {goal} reps
            </p>
            <progress className="w-full accent-teal-400" value={Math.min(count, goal)} max={goal} />
            <select
              aria-label="Camera"
              disabled={active || loading}
              value={choice}
              onChange={(e) => camera(e.target.value)}
              className="bg-gray-700 p-2 w-full rounded"
            >
              <option value="user">Front camera</option>
              <option value="environment">Rear camera</option>
              {choice.startsWith('id:') && !devices.some((d) => 'id:' + d.deviceId === choice) && (
                <option value={choice}>Saved camera</option>
              )}
              {devices.map((d, i) => (
                <option key={d.deviceId} value={'id:' + d.deviceId}>
                  {d.label || 'Camera ' + (i + 1)}
                </option>
              ))}
            </select>
            {config.original && (
              <label className="block text-sm">
                <input
                  type="checkbox"
                  checked={legacy}
                  disabled={!!count || loading || active || phase === 'paused'}
                  onChange={(e) => {
                    movement.current = null
                    choose(e.target.checked)
                  }}
                />{' '}
                Use original squat counter
              </label>
            )}
            <div className="grid gap-2 [&>button]:rounded-lg [&>button]:py-2 font-semibold">
              {!active && !loading && (
                <button className="bg-green-700" onClick={run}>
                  {phase === 'paused' ? 'Resume' : phase === 'error' ? 'Retry camera' : 'Start Tracking'}
                </button>
              )}
              {active && (
                <button className="bg-indigo-600" onClick={() => stop('paused')}>
                  Pause
                </button>
              )}
              {(active || loading || phase === 'paused') && (
                <button className="bg-red-700" onClick={finish}>
                  Stop Tracking
                </button>
              )}
              {!active && !loading && (
                <button
                  className="bg-blue-600"
                  onClick={() => {
                    begin()
                    setCount((n) => n + 1)
                    setFeedback('Rep counted manually')
                  }}
                >
                  Count manually
                </button>
              )}
              <button className="bg-teal-700 disabled:opacity-40" disabled={!count} onClick={save}>
                Save workout
              </button>
              <button className="bg-gray-700" onClick={reset}>
                Reset counter
              </button>
            </div>
            <p className="text-sm text-gray-300">Save before leaving to add this session to history.</p>
            {gif && !active && !loading && (
              <picture>
                {!['squat', 'lunges'].includes(gif) && (
                  <source srcSet={'/' + gif + '.webp'} type="image/webp" />
                )}
                <img
                  src={'/' + gif + '.gif'}
                  loading="lazy"
                  alt={title + ' demonstration'}
                  className="rounded-xl max-h-64 mx-auto"
                />
              </picture>
            )}
            <h2 className="text-xl font-bold">Tips for {title}</h2>
            <ul className="list-disc pl-5 space-y-2 text-gray-300">
              {tips.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <details className="bg-gray-700 p-3 rounded-lg">
              <summary className="cursor-pointer font-semibold">Form and troubleshooting</summary>
              <ul className="mt-3 text-sm space-y-1">
                {(
                  guide || [
                    'Use even lighting and keep the relevant joints in view.',
                    'Use a steady pace. If detection fails, stop tracking and count manually.',
                  ]
                ).map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </details>
          </fieldset>
        </div>
      </div>
    </div>
  )
}
ExerciseTracker.propTypes = {
  config: PropTypes.shape({
    noPose: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    goal: PropTypes.number.isRequired,
    gif: PropTypes.string,
    guide: PropTypes.arrayOf(PropTypes.string),
    tips: PropTypes.arrayOf(PropTypes.string).isRequired,
    create: PropTypes.func.isRequired,
    original: PropTypes.func,
  }).isRequired,
}
