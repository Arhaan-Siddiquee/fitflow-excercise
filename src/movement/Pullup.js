export default function create({ canvasRef, rep, setFeedback, title = 'Pull-up' }) {
  const countingStateRef = { current: 'up' }
  const confidenceThresholdRef = { current: 0.5 }
  const countPullups = (pose) => {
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
      setFeedback('Position yourself better - make sure your upper body is visible')
      return
    }
    const shoulderY = (leftShoulder.y + rightShoulder.y) / 2
    const wristY = (leftWrist.y + rightWrist.y) / 2
    const normalizedDist = (wristY - shoulderY) / Math.abs(leftShoulder.y - rightShoulder.y)
    const upThreshold = 0.8
    const downThreshold = 0.2
    if (countingStateRef.current === 'up' && normalizedDist < downThreshold) {
      countingStateRef.current = 'down'
      setFeedback(title === 'Pull-up' ? 'Good! Now pull yourself up' : 'Good! Now lower your arms')
    } else if (countingStateRef.current === 'down' && normalizedDist > upThreshold) {
      countingStateRef.current = 'up'
      rep()
      setFeedback(title + ' completed! Great job!')
    }
  }

  const drawPose = (pose) => {
    const ctx = canvasRef.current.getContext('2d')
    ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height)

    if (pose.keypoints) {
      drawConnections(ctx, pose.keypoints)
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
    ctx.font = '20px Arial'
    ctx.fillStyle = 'white'
    ctx.fillText(`State: ${countingStateRef.current.toUpperCase()}`, 10, 30)
  }

  const drawConnections = (ctx, keypoints) => {
    // Define connections between keypoints for a simplified skeleton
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

    // Create a map for quick lookup
    const keypointMap = {}
    keypoints.forEach((keypoint) => {
      if (keypoint.name) {
        keypointMap[keypoint.name] = keypoint
      }
    })

    // Draw the connections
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

  // Manual tracking functions

  return { count: countPullups, draw: drawPose }
}
