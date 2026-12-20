import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, ArrowRight, ScanLine, ChartNoAxesColumn, Salad, Box, Pause, Play } from 'lucide-react'
import MotionStudy from '../components/MotionStudy'
import PropTypes from 'prop-types'
import stride from '../assets/stride.webp'

const features = [
  [ScanLine, 'Rep tracking', 'Count with your camera or by hand.', '/workout'],
  [ChartNoAxesColumn, 'Progress', 'Review sessions and plan your week.', '/dashboard'],
  [Salad, 'Nutrition', 'Log meals, macros and water.', '/diet-plan'],
]

// Rotate a bundle of elliptical paths in 3D. Perspective drives both
// the projected positions and the apparent size of the orbiting particles.
function Orbit({ paused }) {
  const ref = useRef()
  useEffect(() => {
    const canvas = ref.current,
      ctx = canvas.getContext('2d')
    if (!ctx) return
    const stage = canvas.parentElement
    let x = 0,
      y = 0,
      tx = 0,
      ty = 0,
      frame,
      last = 0,
      visible = false
    const stars = Array.from({ length: 150 }, () => [
      Math.random() * 6.28,
      Math.random() * 0.62 + 0.18,
      Math.random() - 0.5,
    ])
    function aim(e) {
      const b = stage.getBoundingClientRect()
      tx = (e.clientX - b.left) / b.width - 0.5
      ty = (e.clientY - b.top) / b.height - 0.5
    }
    function reset() {
      tx = ty = 0
    }
    function draw(now) {
      frame = 0
      if (!visible) return
      if (!paused) frame = requestAnimationFrame(draw)
      if (now && now - last < 32) return
      last = now
      const t = now * 0.00034
      x += (tx - x) * 0.09
      y += (ty - y) * 0.09
      const w = canvas.width
      ctx.clearRect(0, 0, w, w)
      ctx.save()
      ctx.translate(w * 0.51, w * 0.47)
      ctx.rotate(-0.43 + x * 0.55 + Math.sin(t) * 0.07)
      const tilt = 0.29 + y * 0.7 + 0.1 * Math.cos(t)
      function project(a, r, h) {
        const z = r * Math.sin(a) * Math.cos(tilt) - h * Math.sin(tilt)
        const k = 1.8 / (1.8 - z)
        return [w * r * Math.cos(a) * k, w * (r * Math.sin(a) * Math.sin(tilt) + h * Math.cos(tilt)) * k, k]
      }
      for (let j = 0; j < 12; j++) {
        ctx.beginPath()
        for (let i = 0; i <= 150; i++) {
          const a = (i * Math.PI) / 75
          const [u, v] = project(a, 0.405 + j * 0.006, 0.033 * Math.sin(2 * a + t + j * 0.13))
          ctx.lineTo(u, v)
        }
        ctx.strokeStyle = j === 0 ? '#c2e7ff80' : '#73bcff24'
        ctx.stroke()
        const [u, v, k] = project(t + j * 2.4, 0.405 + j * 0.006, 0.033 * Math.sin(3 * t + j * 4.93))
        ctx.fillStyle = '#d6efff'
        ctx.beginPath()
        ctx.arc(u, v, 2 * k, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.fillStyle = '#98d5ff99'
      for (const [a, r, h] of stars) {
        const [u, v, k] = project(a + t * 0.32, r, h)
        ctx.fillRect(u, v, k * 1.8, k * 1.8)
      }
      ctx.restore()
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible && !frame) draw(0)
    })
    observer.observe(stage)
    stage.addEventListener('pointermove', aim)
    stage.addEventListener('pointerleave', reset)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      stage.removeEventListener('pointermove', aim)
      stage.removeEventListener('pointerleave', reset)
    }
  }, [paused])
  return <canvas aria-hidden="true" ref={ref} width="1000" height="1000" />
}
Orbit.propTypes = { paused: PropTypes.bool.isRequired }

export default function Landing() {
  const [study, toggle] = useState(false)
  const [paused, set] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  return (
    <div className={'landing' + (paused ? ' still' : '')}>
      <section className="hero">
        <div className="intro">
          <div className="micro flex items-center gap-3">
            <i /> Camera-based fitness tracking
          </div>
          <h1>
            Move better.
            <br />
            <span>Train smarter.</span>
          </h1>
          <p>Count reps with your camera, learn proper form and track your progress in one place.</p>
          <div className="actions">
            <Link to="/workout">
              Start workout <ArrowRight size={19} />
            </Link>
            <Link to="/tutorials">
              Explore tutorials <ArrowUpRight size={17} />
            </Link>
          </div>
        </div>
        <div className="scene">
          <Orbit paused={paused} />
          {study ? (
            <MotionStudy paused={paused} />
          ) : (
            <div className="runner">
              <img src={stride} alt="" />
              {['arm', 'shoulder', 'leg'].map((area) => (
                <Link
                  className={'pin ' + area}
                  key={area}
                  to={'/tutorials?area=' + area}
                  aria-label={'Explore ' + area + ' tutorials'}
                >
                  <i />
                  <span>
                    {area} <ArrowUpRight size={12} />
                  </span>
                </Link>
              ))}
            </div>
          )}
          <div className="motion-controls">
            {study && <small>Drag to rotate</small>}
            <button aria-pressed={study} onClick={() => toggle(!study)}>
              <Box size={15} />
              {study ? 'Body targets' : '3D motion'}
            </button>
            <button
              className="pause"
              onClick={() => set(!paused)}
              aria-label={paused ? 'Play motion' : 'Pause motion'}
            >
              {paused ? <Play size={14} /> : <Pause size={14} />}
            </button>
          </div>
        </div>
      </section>
      <section className="features">
        {features.map(([Icon, title, copy, to]) => (
          <Link key={title} to={to}>
            <Icon size={25} strokeWidth={1.4} />
            <div>
              <h2>{title}</h2>
              <p>{copy}</p>
            </div>
            <ArrowUpRight size={18} />
          </Link>
        ))}
      </section>
    </div>
  )
}
