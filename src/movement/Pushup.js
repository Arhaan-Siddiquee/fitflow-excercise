export default function create({ canvasRef, rep, setFeedback }) {
  const countingStateRef = { current: 'up' }
  const confidenceThresholdRef = { current: 0.5 }
  const lastRepTimeRef = { current: 0 }
  const stateStabilityCounterRef = { current: 0 }
  const countPushups = (pose) => {
    // Get relevant keypoints
    const findKeypoint = (name) => pose.keypoints.find((kp) => kp.name === name)

    const leftShoulder = findKeypoint('left_shoulder')
    const rightShoulder = findKeypoint('right_shoulder')
    const leftElbow = findKeypoint('left_elbow')
    const rightElbow = findKeypoint('right_elbow')
    const leftWrist = findKeypoint('left_wrist')
    const rightWrist = findKeypoint('right_wrist')

    // Check if core keypoints are detected with good confidence
    const keypoints = [leftShoulder, rightShoulder, leftElbow, rightElbow, leftWrist, rightWrist]
    const coreDetected = keypoints.filter((kp) => kp && kp.score > confidenceThresholdRef.current).length >= 4

    if (!coreDetected) {
      setFeedback('Position yourself better - ensure your upper body is clearly visible')
      return
    }

    // Calculate elbow angle to determine push-up state
    let leftElbowAngle = 180
    let rightElbowAngle = 180

    if (leftShoulder && leftElbow && leftWrist) {
      leftElbowAngle = calculateAngle(
        [leftShoulder.x, leftShoulder.y],
        [leftElbow.x, leftElbow.y],
        [leftWrist.x, leftWrist.y],
      )
    }

    if (rightShoulder && rightElbow && rightWrist) {
      rightElbowAngle = calculateAngle(
        [rightShoulder.x, rightShoulder.y],
        [rightElbow.x, rightElbow.y],
        [rightWrist.x, rightWrist.y],
      )
    }

    // Take the better detected angle or average if both are good
    let elbowAngle
    if (leftElbow?.score > 0.5 && rightElbow?.score > 0.5) {
      elbowAngle = (leftElbowAngle + rightElbowAngle) / 2
    } else if (leftElbow?.score > 0.5) {
      elbowAngle = leftElbowAngle
    } else if (rightElbow?.score > 0.5) {
      elbowAngle = rightElbowAngle
    } else {
      // Not enough data
      return
    }

    // Check elbow angle and shoulders height to determine push-up position
    // In a push-up, elbows bend (angle decreases) when going down

    // Up position: Elbow angle is large (arms extended)
    // Down position: Elbow angle is small (arms bent)
    const upThreshold = 150 // Nearly straight arms
    const downThreshold = 100 // Bent arms (about 90 degrees)

    const currentTime = Date.now()
    const timeSinceLastRep = currentTime - lastRepTimeRef.current
    const minRepTime = 500 // Minimum time between reps in ms

    // Determine push-up state with stability counter
    if (countingStateRef.current === 'up' && elbowAngle < downThreshold) {
      stateStabilityCounterRef.current++

      // Require stability before changing state
      if (stateStabilityCounterRef.current >= 3) {
        countingStateRef.current = 'down'
        stateStabilityCounterRef.current = 0
        setFeedback('Good! Now push back up')
      }
    } else if (countingStateRef.current === 'down' && elbowAngle > upThreshold) {
      stateStabilityCounterRef.current++

      // Require stability before counting a rep
      if (stateStabilityCounterRef.current >= 3 && timeSinceLastRep > minRepTime) {
        countingStateRef.current = 'up'
        stateStabilityCounterRef.current = 0
        rep()
        lastRepTimeRef.current = currentTime
        setFeedback('Push-up completed! Great job!')
      }
    }
  }

  // Helper function to calculate angle between three points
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

    if (pose && pose.keypoints) {
      pose.keypoints.forEach((keypoint) => {
        if (keypoint.score > confidenceThresholdRef.current) {
          const { x, y } = keypoint

          ctx.beginPath()
          ctx.arc(x, y, 6, 0, 2 * Math.PI)
          ctx.fillStyle = 'white'
          ctx.fill()

          ctx.beginPath()
          ctx.arc(x, y, 4, 0, 2 * Math.PI)

          if (keypoint.name === 'left_shoulder' || keypoint.name === 'right_shoulder') {
            ctx.fillStyle = '#00ff00' // Green for shoulders
          } else if (keypoint.name === 'left_elbow' || keypoint.name === 'right_elbow') {
            ctx.fillStyle = '#ffff00' // Yellow for elbows
          } else if (keypoint.name === 'left_wrist' || keypoint.name === 'right_wrist') {
            ctx.fillStyle = '#ff00ff' // Pink for wrists
          } else {
            ctx.fillStyle = '#ff0000' // Red for other keypoints
          }

          ctx.fill()
        }
      })

      // Draw connections between keypoints
      const connections = [
        ['left_shoulder', 'right_shoulder'],
        ['left_shoulder', 'left_elbow'],
        ['left_elbow', 'left_wrist'],
        ['right_shoulder', 'right_elbow'],
        ['right_elbow', 'right_wrist'],
      ]

      ctx.strokeStyle = 'aqua'
      ctx.lineWidth = 3

      connections.forEach(([start, end]) => {
        const startPoint = pose.keypoints.find((kp) => kp.name === start)
        const endPoint = pose.keypoints.find((kp) => kp.name === end)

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

    // Draw exercise-specific guides
    {
      ctx.font = '20px Arial'
      ctx.fillStyle = 'white'
      ctx.fillText(`State: ${countingStateRef.current.toUpperCase()}`, 10, 30)
    }
  }

  // Manual count button handler

  return { count: countPushups, draw: drawPose }
}
