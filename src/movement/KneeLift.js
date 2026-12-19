export default function create({ canvasRef, rep, setFeedback, mode }) {
  const rest = {}
  let lifted = null
  function count({ keypoints }) {
    const points = Object.fromEntries(keypoints.map((k) => [k.name, k]))
    const legs = ['left', 'right'].map((side) => ['hip', 'knee', 'ankle'].map((j) => points[side + '_' + j]))
    if (!legs.flat().every((k) => k?.score > 0.4))
      return setFeedback('Keep both hips, knees and ankles visible')
    const heights = legs.map(([hip, knee, ankle], i) => {
      const length = Math.max(1, Math.hypot(ankle.x - knee.x, ankle.y - knee.y))
      const gap = (knee.y - hip.y) / length
      rest[i] ??= gap
      return rest[i] - gap
    })
    const target = mode === 'HighKnees' ? 0.8 : mode === 'Morning' ? 0.45 : 0.25
    if (lifted !== null && heights[lifted] < target * 0.4) {
      rep()
      lifted = null
      setFeedback('Good! Switch sides')
    }
    if (lifted === null) {
      const i = heights.findIndex((h, j) => h >= target && heights[1 - j] < target * 0.5)
      if (i >= 0) {
        lifted = i
        setFeedback('Lower your knee')
      }
    }
  }
  function draw({ keypoints }) {
    const c = canvasRef.current,
      ctx = c.getContext('2d')
    ctx.clearRect(0, 0, c.width, c.height)
    ctx.fillStyle = '#48c4a4'
    for (const k of keypoints)
      if (k.score > 0.4 && /hip|knee|ankle/.test(k.name)) {
        ctx.beginPath()
        ctx.arc(k.x, k.y, 6, 0, Math.PI * 2)
        ctx.fill()
      }
  }
  return { count, draw }
}
