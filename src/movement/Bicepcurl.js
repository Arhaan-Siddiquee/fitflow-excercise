export default function create({ canvasRef, rep, setFeedback }) {
  const countingStateRef = { current: 'up' }
  const confidenceThresholdRef = { current: 0.5 }
  const countBicepCurls = (pose) => {
    if (!pose || !pose.keypoints) return

    const findKeypoint = (name) => pose.keypoints.find((kp) => kp.name === name)
    const leftShoulder = findKeypoint('left_shoulder')
    const rightShoulder = findKeypoint('right_shoulder')
    const leftElbow = findKeypoint('left_elbow')
    const rightElbow = findKeypoint('right_elbow')
    const leftWrist = findKeypoint('left_wrist')
    const rightWrist = findKeypoint('right_wrist')

    const keypoints = [leftShoulder, rightShoulder, leftElbow, rightElbow, leftWrist, rightWrist]
    const allDetected = keypoints.every((kp) => kp && kp.score > confidenceThresholdRef.current)

    if (!allDetected) {
      setFeedback('Position yourself better - make sure your arms are visible')
      return
    }

    const leftAngle = calculateAngle(
      [leftShoulder.x, leftShoulder.y],
      [leftElbow.x, leftElbow.y],
      [leftWrist.x, leftWrist.y],
    )

    const rightAngle = calculateAngle(
      [rightShoulder.x, rightShoulder.y],
      [rightElbow.x, rightElbow.y],
      [rightWrist.x, rightWrist.y],
    )

    const avgAngle = (leftAngle + rightAngle) / 2
    const upThreshold = 160
    const downThreshold = 60

    if (countingStateRef.current === 'up' && avgAngle < downThreshold) {
      countingStateRef.current = 'down'
      setFeedback('Good! Now curl back up')
    } else if (countingStateRef.current === 'down' && avgAngle > upThreshold) {
      countingStateRef.current = 'up'
      rep()
      setFeedback('Bicep curl completed! Great job!')
    }
  }

  const calculateAngle = (p1, p2, p3) => {
    const radians = Math.atan2(p3[1] - p2[1], p3[0] - p2[0]) - Math.atan2(p1[1] - p2[1], p1[0] - p2[0])
    let angle = Math.abs((radians * 180.0) / Math.PI)
    if (angle > 180.0) {
      angle = 360.0 - angle
    }
    return angle
  }

  const drawPose = (pose) => {
    const ctx = canvasRef.current.getContext('2d')
    ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height)

    if (pose.keypoints) {
      // Draw connections
      drawConnections(ctx, pose.keypoints)

      // Draw keypoints
      pose.keypoints.forEach((keypoint) => {
        if (keypoint.score > confidenceThresholdRef.current) {
          const { x, y } = keypoint
          ctx.beginPath()
          ctx.arc(x, y, 6, 0, 2 * Math.PI)
          ctx.fillStyle = 'white'
          ctx.fill()
          ctx.beginPath()
          ctx.arc(x, y, 4, 0, 2 * Math.PI)

          if (keypoint.name && keypoint.name.includes('face')) {
            ctx.fillStyle = '#ff0000'
          } else if (keypoint.name && (keypoint.name.includes('shoulder') || keypoint.name.includes('hip'))) {
            ctx.fillStyle = '#00ff00'
          } else if (keypoint.name && (keypoint.name.includes('elbow') || keypoint.name.includes('wrist'))) {
            ctx.fillStyle = '#ffff00'
          } else if (keypoint.name && (keypoint.name.includes('knee') || keypoint.name.includes('ankle'))) {
            ctx.fillStyle = '#00ffff'
          } else {
            ctx.fillStyle = '#ff00ff'
          }
          ctx.fill()
        }
      })
    }

    // Draw bicep curl guide line
    ctx.strokeStyle = 'aqua'
    ctx.lineWidth = 2
    ctx.setLineDash([5, 5])
    const height = canvasRef.current.height
    ctx.beginPath()
    ctx.moveTo(0, height * 0.6)
    ctx.lineTo(canvasRef.current.width, height * 0.6)
    ctx.stroke()
    ctx.setLineDash([])

    // Draw state and rep count
    ctx.font = '20px Arial'
    ctx.fillStyle = 'white'
    ctx.fillText(`State: ${countingStateRef.current.toUpperCase()}`, 10, 30)
  }

  const drawConnections = (ctx, keypoints) => {
    const connections = [
      ['nose', 'left_eye'],
      ['nose', 'right_eye'],
      ['left_eye', 'left_ear'],
      ['right_eye', 'right_ear'],
      ['nose', 'left_shoulder'],
      ['nose', 'right_shoulder'],
      ['left_shoulder', 'left_elbow'],
      ['right_shoulder', 'right_elbow'],
      ['left_elbow', 'left_wrist'],
      ['right_elbow', 'right_wrist'],
      ['left_shoulder', 'right_shoulder'],
      ['left_shoulder', 'left_hip'],
      ['right_shoulder', 'right_hip'],
      ['left_hip', 'right_hip'],
      ['left_hip', 'left_knee'],
      ['right_hip', 'right_knee'],
      ['left_knee', 'left_ankle'],
      ['right_knee', 'right_ankle'],
    ]

    const keypointMap = {}
    keypoints.forEach((keypoint) => {
      if (keypoint.name) {
        keypointMap[keypoint.name] = keypoint
      }
    })

    ctx.strokeStyle = 'aqua'
    ctx.lineWidth = 3

    connections.forEach(([startName, endName]) => {
      const startPoint = keypointMap[startName]
      const endPoint = keypointMap[endName]

      if (
        startPoint &&
        endPoint &&
        startPoint.score > confidenceThresholdRef.current &&
        endPoint.score > confidenceThresholdRef.current
      ) {
        ctx.beginPath()
        ctx.moveTo(startPoint.x, startPoint.y)
        ctx.lineTo(endPoint.x, endPoint.y)
        ctx.stroke()
      }
    })
  }

  return { count: countBicepCurls, draw: drawPose }
}
