import { useEffect, useRef } from 'react'
import PropTypes from 'prop-types'

// Joint coordinates in metres. The runner faces +X, with Y up and Z lateral.
const add = (a, b) => a.map((v, i) => v + b[i])
const scale = (a, s) => a.map((v) => v * s)
const cross = ([a, b, c], [x, y, z]) => [b * z - c * y, c * x - a * z, a * y - b * x]
const unit = (a) => scale(a, 1 / Math.hypot(...a))
const limb = (origin, length, angle) => add(origin, [length * Math.sin(angle), -length * Math.cos(angle), 0])
const tau = Math.PI * 2

function render(ctx, time, yaw) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  function project([x, y, z]) {
    const k = 435 / (1 - (x * s + z * c) / 4)
    return [475 + (x * c - z * s) * k, 510 - y * k]
  }
  function line(points, color, width = 1) {
    ctx.beginPath()
    for (const point of points) ctx.lineTo(...project(point))
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.stroke()
  }
  // Build elliptical cross sections perpendicular to each bone.
  function mesh(a, b, radii, depth = 1) {
    const axis = add(b, scale(a, -1))
    const u = unit(cross(axis, [0, 0, 1])),
      v = unit(cross(axis, u))
    const strips = Array.from({ length: 16 }, () => [])
    radii.forEach((r, i) => {
      const center = add(a, scale(axis, i / (radii.length - 1)))
      const ring = strips.map((strip, j) => {
        const angle = (j * tau) / strips.length
        const p = add(center, add(scale(u, r * Math.cos(angle)), scale(v, depth * r * Math.sin(angle))))
        strip.push(p)
        return p
      })
      line([...ring, ring[0]], '#85cbffa6', 1.4)
    })
    strips.forEach((strip) => line(strip, '#94cdff88', 1.3))
    line([a, b], '#dbf4ffcc', 2)
    for (const p of [a, b]) {
      ctx.beginPath()
      ctx.arc(...project(p), 4, 0, tau)
      ctx.fillStyle = '#fff'
      ctx.fill()
    }
  }
  ctx.clearRect(0, 0, 1000, 1000)
  const bob = 0.037 * Math.cos(time * 2)
  const hip = [-0.08, bob, 0],
    neck = [0.14, 0.54 + bob, 0]
  mesh(hip, neck, [0.095, 0.128, 0.11, 0.098, 0.105, 0.13, 0.145, 0.12, 0.065], 1.42)
  mesh(neck, add(neck, [0.075, 0.245, 0]), [0.055, 0.061, 0.094, 0.102, 0.094, 0.07, 0.015], 0.87)
  for (const side of [-1, 1]) {
    const phase = time + (side === 1 ? 0 : Math.PI)
    const swing = Math.cos(phase)
    const pelvis = add(hip, [0.035 * swing, 0, 0.09 * side])
    const knee = limb(pelvis, 0.435, 0.43 + 0.91 * swing)
    const flex = 0.36 + (1.65 * (1 + Math.cos(phase + 1.3))) / 2
    const ankle = limb(knee, 0.43, 0.43 + 0.91 * swing - flex)
    mesh(pelvis, knee, [0.07, 0.091, 0.09, 0.081, 0.071, 0.061, 0.052])
    mesh(knee, ankle, [0.052, 0.064, 0.066, 0.051, 0.037, 0.028, 0.032])
    mesh(
      add(ankle, [-0.045, -0.035, 0]),
      limb(ankle, 0.19, 1.1 + 0.4 * swing),
      [0.034, 0.051, 0.044, 0.035, 0.022],
      1.15,
    )
    const shoulder = add(neck, [-0.045 * swing, -0.057, 0.185 * side])
    const elbow = limb(shoulder, 0.31, -0.31 - 1.04 * swing)
    const wrist = limb(elbow, 0.265, 1.34 - 1.26 * swing)
    mesh(shoulder, elbow, [0.058, 0.065, 0.055, 0.052, 0.036])
    mesh(elbow, wrist, [0.037, 0.046, 0.038, 0.028, 0.024])
    mesh(wrist, limb(wrist, 0.113, 1.48 - 1.26 * swing), [0.023, 0.044, 0.038, 0.021])
  }
}

export default function MotionStudy({ paused }) {
  const canvas = useRef()
  const pose = useRef({ time: 0, yaw: -0.32 })
  useEffect(() => {
    const node = canvas.current,
      ctx = node.getContext('2d')
    if (!ctx) return
    const state = pose.current
    let frame,
      last = 0,
      start
    function draw() {
      render(ctx, state.time, state.yaw)
    }
    function tick(now) {
      frame = requestAnimationFrame(tick)
      if (now - last < 33) return
      state.time += Math.min(now - last, 48) * 0.007
      last = now
      draw()
    }
    function down(e) {
      node.setPointerCapture(e.pointerId)
      start = e.clientX
    }
    function move(e) {
      if (!node.hasPointerCapture(e.pointerId)) return
      state.yaw += ((e.clientX - start) * tau) / node.clientWidth
      start = e.clientX
      draw()
    }
    function key(e) {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault()
        state.yaw += e.key === 'ArrowLeft' ? -0.2 : 0.2
        draw()
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame)
      if (entry.isIntersecting && !paused) frame = requestAnimationFrame(tick)
    })
    draw()
    observer.observe(node)
    node.addEventListener('pointerdown', down)
    node.addEventListener('pointermove', move)
    node.addEventListener('keydown', key)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      node.removeEventListener('pointerdown', down)
      node.removeEventListener('pointermove', move)
      node.removeEventListener('keydown', key)
    }
  }, [paused])
  return (
    <canvas
      className="study"
      ref={canvas}
      width="1000"
      height="1000"
      tabIndex={0}
      aria-label="3D runner. Drag or use left and right arrow keys to rotate."
    />
  )
}
MotionStudy.propTypes = { paused: PropTypes.bool.isRequired }
