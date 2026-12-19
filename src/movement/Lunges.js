export default function create({ canvasRef, rep, setFeedback }) {
  const countingStateRef = { current: 'up' }
  const confidenceThresholdRef = { current: 0.5 }
  const lastRepTimeRef = { current: 0 }
  const stateStabilityCounterRef = { current: 0 }
  const countSquats = (pose) => {
    const findKeypoint = (name) => pose.keypoints.find((kp) => kp.name === name)

    const leftHip = findKeypoint('left_hip')
    const rightHip = findKeypoint('right_hip')
    const leftKnee = findKeypoint('left_knee')
    const rightKnee = findKeypoint('right_knee')
    const leftAnkle = findKeypoint('left_ankle')
    const rightAnkle = findKeypoint('right_ankle')

    const hipDetected =
      leftHip?.score > confidenceThresholdRef.current || rightHip?.score > confidenceThresholdRef.current
    const kneeDetected =
      leftKnee?.score > confidenceThresholdRef.current || rightKnee?.score > confidenceThresholdRef.current
    const ankleDetected =
      leftAnkle?.score > confidenceThresholdRef.current || rightAnkle?.score > confidenceThresholdRef.current

    if (!hipDetected || !kneeDetected || !ankleDetected) {
      setFeedback('Position yourself better - make sure your full legs are visible')
      return
    }
    let leftKneeAngle = 180
    let rightKneeAngle = 180

    if (leftHip && leftKnee && leftAnkle) {
      leftKneeAngle = calculateAngle(
        [leftHip.x, leftHip.y],
        [leftKnee.x, leftKnee.y],
        [leftAnkle.x, leftAnkle.y],
      )
    }

    if (rightHip && rightKnee && rightAnkle) {
      rightKneeAngle = calculateAngle(
        [rightHip.x, rightHip.y],
        [rightKnee.x, rightKnee.y],
        [rightAnkle.x, rightAnkle.y],
      )
    }

    let kneeAngle
    if (leftKnee?.score > 0.5 && rightKnee?.score > 0.5) {
      kneeAngle = (leftKneeAngle + rightKneeAngle) / 2
    } else if (leftKnee?.score > 0.5) {
      kneeAngle = leftKneeAngle
    } else if (rightKnee?.score > 0.5) {
      kneeAngle = rightKneeAngle
    } else {
      return
    }
    const standingThreshold = 160
    const squattingThreshold = 130
    const currentTime = Date.now()
    const timeSinceLastRep = currentTime - lastRepTimeRef.current
    const minRepTime = 500
    if (countingStateRef.current === 'up' && kneeAngle < squattingThreshold) {
      stateStabilityCounterRef.current++
      if (stateStabilityCounterRef.current >= 3) {
        countingStateRef.current = 'down'
        stateStabilityCounterRef.current = 0
        setFeedback('Good lunge position! Now stand back up')
      }
    } else if (countingStateRef.current === 'down' && kneeAngle > standingThreshold) {
      stateStabilityCounterRef.current++
      if (stateStabilityCounterRef.current >= 3 && timeSinceLastRep > minRepTime) {
        countingStateRef.current = 'up'
        stateStabilityCounterRef.current = 0
        rep()
        lastRepTimeRef.current = currentTime
        setFeedback('Lunge completed! Great job!')
      }
    } else {
      stateStabilityCounterRef.current = 0
    }
  }
  const calculateAngle = (p1, p2, p3) => {
    if (!p1 || !p2 || !p3) return 180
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
    {
      const findKeypoint = (name) => pose.keypoints.find((kp) => kp.name === name)
      const leftHip = findKeypoint('left_hip')
      const rightHip = findKeypoint('right_hip')

      if (leftHip && rightHip) {
        const hipY = (leftHip.y + rightHip.y) / 2

        ctx.strokeStyle = 'rgba(0, 255, 255, 0.6)'
        ctx.lineWidth = 3
        ctx.setLineDash([5, 5])
        const standingPosition = hipY - 40
        const squattingPosition = hipY + 40

        ctx.beginPath()
        ctx.moveTo(0, standingPosition)
        ctx.lineTo(canvasRef.current.width, standingPosition)
        ctx.stroke()

        ctx.beginPath()
        ctx.moveTo(0, squattingPosition)
        ctx.lineTo(canvasRef.current.width, squattingPosition)
        ctx.stroke()

        ctx.fillStyle = 'rgba(0, 255, 255, 0.8)'
        ctx.font = '14px Arial'
        ctx.fillText('STANDING', 10, standingPosition - 5)
        ctx.fillText('LUNGE DEPTH', 10, squattingPosition - 5)

        ctx.setLineDash([])
      }
    }
    {
      const findKeypoint = (name) => pose.keypoints.find((kp) => kp.name === name)
      const leftHip = findKeypoint('left_hip')
      const leftKnee = findKeypoint('left_knee')
      const leftAnkle = findKeypoint('left_ankle')

      if (leftHip && leftKnee && leftAnkle) {
        const angle = calculateAngle(
          [leftHip.x, leftHip.y],
          [leftKnee.x, leftKnee.y],
          [leftAnkle.x, leftAnkle.y],
        )

        ctx.font = '16px Arial'
        ctx.fillStyle = 'white'
        ctx.fillText(`Knee Angle: ${angle.toFixed(0)}°`, 10, 100)
      }
    }
    ctx.font = 'bold 20px Arial'
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'
    ctx.fillText(`State: ${countingStateRef.current.toUpperCase()}`, 10, 30)
  }
  const drawConnections = (ctx, keypoints) => {
    const keypointMap = {}
    keypoints.forEach((keypoint) => {
      if (keypoint.name) {
        keypointMap[keypoint.name] = keypoint
      }
    })

    const connections = [
      { points: ['nose', 'left_eye'], color: 'rgba(255, 0, 0, 0.8)' },
      { points: ['nose', 'right_eye'], color: 'rgba(255, 0, 0, 0.8)' },
      { points: ['left_eye', 'left_ear'], color: 'rgba(255, 0, 0, 0.8)' },
      { points: ['right_eye', 'right_ear'], color: 'rgba(255, 0, 0, 0.8)' },

      { points: ['left_shoulder', 'right_shoulder'], color: 'rgba(0, 255, 0, 0.8)' },
      { points: ['left_shoulder', 'left_hip'], color: 'rgba(0, 255, 0, 0.8)' },
      { points: ['right_shoulder', 'right_hip'], color: 'rgba(0, 255, 0, 0.8)' },
      { points: ['left_hip', 'right_hip'], color: 'rgba(0, 255, 0, 0.8)' },

      { points: ['left_shoulder', 'left_elbow'], color: 'rgba(255, 255, 0, 0.8)' },
      { points: ['left_elbow', 'left_wrist'], color: 'rgba(255, 255, 0, 0.8)' },
      { points: ['right_shoulder', 'right_elbow'], color: 'rgba(255, 255, 0, 0.8)' },
      { points: ['right_elbow', 'right_wrist'], color: 'rgba(255, 255, 0, 0.8)' },

      { points: ['left_hip', 'left_knee'], color: 'rgba(0, 255, 255, 0.8)' },
      { points: ['left_knee', 'left_ankle'], color: 'rgba(0, 255, 255, 0.8)' },
      { points: ['right_hip', 'right_knee'], color: 'rgba(0, 255, 255, 0.8)' },
      { points: ['right_knee', 'right_ankle'], color: 'rgba(0, 255, 255, 0.8)' },
    ]
    connections.forEach((connection) => {
      const startKeypoint = keypointMap[connection.points[0]]
      const endKeypoint = keypointMap[connection.points[1]]

      if (
        startKeypoint &&
        endKeypoint &&
        startKeypoint.score > confidenceThresholdRef.current &&
        endKeypoint.score > confidenceThresholdRef.current
      ) {
        ctx.beginPath()
        ctx.moveTo(startKeypoint.x, startKeypoint.y)
        ctx.lineTo(endKeypoint.x, endKeypoint.y)
        ctx.strokeStyle = connection.color
        ctx.lineWidth = 3
        ctx.stroke()
      }
    })
  }

  return { count: countSquats, draw: drawPose }
}
