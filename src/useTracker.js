import { useState, useRef, useEffect } from 'react'
import { camera } from './services/cameraManager'
import { acquire } from './services/poseModelManager'

export function useTracker(onPose) {
  const video = useRef(null),
    canvas = useRef(null),
    callback = useRef(onPose)
  const [phase, set] = useState('idle'),
    [info, show] = useState('')
  const [devices, list] = useState([])
  const [choice, select] = useState(() => {
    try {
      return localStorage.getItem('fitflow.camera') || 'user'
    } catch {
      return 'user'
    }
  })
  const session = useRef()
  useEffect(() => {
    callback.current = onPose
  })
  useEffect(() => {
    function leave() {
      session.current?.stop('paused')
    }
    function hidden() {
      if (document.hidden) leave()
    }
    window.addEventListener('pagehide', leave)
    document.addEventListener('visibilitychange', hidden)
    return () => {
      session.current?.stop()
      window.removeEventListener('pagehide', leave)
      document.removeEventListener('visibilitychange', hidden)
    }
  }, [])
  async function start() {
    if (session.current) return
    const v = video.current,
      c = canvas.current
    let lease,
      frame,
      cancelled = false,
      last = -Infinity,
      previous = -1
    function stop(next, message = '') {
      if (cancelled) return
      cancelled = true
      cancelAnimationFrame(frame)
      cam.stop()
      lease?.release()
      session.current = null
      c.getContext('2d')?.clearRect(0, 0, c.width, c.height)
      if (next) {
        set(next)
        show(message)
      }
    }
    const fail = (error) =>
      stop(
        'error',
        (error.name === 'NotAllowedError'
          ? 'Camera permission denied. Allow access and retry.'
          : error.message) + ' Manual counting is available.',
      )
    const cam = camera(v, choice, () => fail(Error('Camera disconnected.')))
    session.current = { stop }
    set('loading')
    show('Waiting for camera permission…')
    async function tick(now) {
      if (cancelled) return
      if (v.readyState >= 2 && v.currentTime !== previous && now - last >= 1000 / 20 - 1) {
        last = now
        previous = v.currentTime
        try {
          if (c.width !== v.videoWidth || c.height !== v.videoHeight) {
            c.width = v.videoWidth
            c.height = v.videoHeight
          }
          const poses = await lease.estimate(v)
          if (cancelled) return
          if (!poses?.length) c.getContext('2d').clearRect(0, 0, c.width, c.height)
          callback.current(poses?.[0])
        } catch (error) {
          fail(error)
          return
        }
      }
      if (!cancelled) frame = requestAnimationFrame(tick)
    }
    try {
      await cam.ready
      if (cancelled) return
      navigator.mediaDevices
        .enumerateDevices?.()
        .then((all) => {
          if (!cancelled) list(all.filter((d) => d.kind === 'videoinput'))
        })
        .catch(() => {})
      show('Loading MoveNet from storage or downloading for first use…')
      lease = acquire()
      const result = await lease.ready
      if (cancelled) return
      show('MoveNet · ' + result.backend + ' · ' + result.source)
      set('running')
      frame = requestAnimationFrame(tick)
    } catch (error) {
      fail(error)
    }
  }
  function stop(next = 'idle') {
    if (session.current) session.current.stop(next)
    else {
      set(next)
      show('')
    }
  }
  function choose(value) {
    select(value)
    try {
      localStorage.setItem('fitflow.camera', value)
    } catch {
      show('Camera choice applies to this visit only.')
    }
  }
  return { video, canvas, phase, info, choice, choose, devices, start, stop }
}
