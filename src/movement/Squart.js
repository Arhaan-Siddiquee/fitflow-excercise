export default function create({ canvasRef, rep, setFeedback }) {
  const countingStateRef = { current: 'standing' }
  const confidenceThresholdRef = { current: 0.4 }
  const lastValidHipPositionRef = { current: null }
  const squatDepthRef = { current: 0 }
  const isAtBottomRef = { current: false }
  const countSquats = (pose) => {
    const findKeypoint = (name) => pose.keypoints.find((kp) => kp.name === name)

    // For squats, we only need to track hip and knee positions - we don't need upper body
    const leftHip = findKeypoint('left_hip')
    const rightHip = findKeypoint('right_hip')
    const leftKnee = findKeypoint('left_knee')
    const rightKnee = findKeypoint('right_knee')
    const leftAnkle = findKeypoint('left_ankle')
    const rightAnkle = findKeypoint('right_ankle')

    // Only check the lower body keypoints for squats
    const keypoints = [leftHip, rightHip, leftKnee, rightKnee]

    // We'll make ankle points optional - detection still works without them
    const essentialPointsDetected = keypoints.every((kp) => kp && kp.score > confidenceThresholdRef.current)

    if (!essentialPointsDetected) {
      setFeedback('Position camera to clearly see your hips and knees')
      return
    }

    // Calculate average hip position (midpoint between left and right hip)
    const hipY = (leftHip.y + rightHip.y) / 2
    const hipX = (leftHip.x + rightHip.x) / 2
    const kneeY = (leftKnee.y + rightKnee.y) / 2

    // Store valid hip position for reference
    lastValidHipPositionRef.current = { x: hipX, y: hipY }

    // Determine the bottom of the frame or use ankle position if detected
    let ankleY
    if (
      leftAnkle &&
      rightAnkle &&
      leftAnkle.score > confidenceThresholdRef.current &&
      rightAnkle.score > confidenceThresholdRef.current
    ) {
      ankleY = (leftAnkle.y + rightAnkle.y) / 2
    } else {
      // If ankles not visible, use a reference point near bottom of frame
      ankleY = canvasRef.current.height * 0.9
    }

    // Calculate hip-to-knee distance relative to knee-to-ankle distance
    // This gives us a normalized measure even without seeing the full body

    // Calculate current hip position as percentage of the range
    // Lower number means hips are lower (deeper squat)
    const normalizedHipPosition = (ankleY - hipY) / (ankleY - kneeY)

    // Updated thresholds focused on hip position relative to knees
    const standingThreshold = 2.0 // Hip position when standing (higher number)
    const squatThreshold = 1.5 // Hip position at proper squat depth (lower number)

    // Calculate current squat depth as a percentage
    // Normalize to 0-100% for visualization
    squatDepthRef.current = Math.max(
      0,
      Math.min(
        100,
        100 * (1 - (normalizedHipPosition - squatThreshold) / (standingThreshold - squatThreshold)),
      ),
    )

    // Standing position is when hips are high relative to knees
    const standingPosition = normalizedHipPosition > standingThreshold
    // Squat position is when hips are closer to knee level
    const squatPosition = normalizedHipPosition < squatThreshold

    // Logic for counting a rep - simplified without strict form checking
    if (countingStateRef.current === 'standing' && squatPosition && !isAtBottomRef.current) {
      isAtBottomRef.current = true
      countingStateRef.current = 'squatting'
      setFeedback('Good! Now stand back up')
    } else if (countingStateRef.current === 'squatting' && standingPosition && isAtBottomRef.current) {
      isAtBottomRef.current = false
      countingStateRef.current = 'standing'
      rep()
      setFeedback('Squat completed! Great job!')
    }
  }

  const drawPose = (pose) => {
    const ctx = canvasRef.current.getContext('2d')
    ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height)

    if (pose.keypoints) {
      // Only draw the lower body connections for squats
      drawLowerBodyConnections(ctx, pose.keypoints)

      // Only visualize lower body keypoints
      pose.keypoints.forEach((keypoint) => {
        // Only draw lower body keypoints
        if (
          keypoint.name &&
          (keypoint.name.includes('hip') || keypoint.name.includes('knee') || keypoint.name.includes('ankle'))
        ) {
          if (keypoint.score > confidenceThresholdRef.current) {
            const { x, y } = keypoint
            ctx.beginPath()
            ctx.arc(x, y, 6, 0, 2 * Math.PI)
            ctx.fillStyle = 'white'
            ctx.fill()
            ctx.beginPath()
            ctx.arc(x, y, 4, 0, 2 * Math.PI)
            if (keypoint.name && keypoint.name.includes('hip')) {
              ctx.fillStyle = '#ff0000'
            } else if (keypoint.name && keypoint.name.includes('knee')) {
              ctx.fillStyle = '#00ff00'
            } else if (keypoint.name && keypoint.name.includes('ankle')) {
              ctx.fillStyle = '#ffff00'
            }
            ctx.fill()
          }
        }
      })
    }

    // Draw squat depth indicator
    const height = canvasRef.current.height
    const width = canvasRef.current.width

    // Draw reference lines for squat positions
    ctx.strokeStyle = 'aqua'
    ctx.lineWidth = 2
    ctx.setLineDash([5, 5])

    // Standing reference line (top line)
    ctx.beginPath()
    ctx.moveTo(0, height * 0.45)
    ctx.lineTo(width, height * 0.45)
    ctx.stroke()

    // Squat depth reference line (bottom line)
    ctx.beginPath()
    ctx.moveTo(0, height * 0.75)
    ctx.lineTo(width, height * 0.75)
    ctx.stroke()
    ctx.setLineDash([])

    // Draw squat depth indicator
    ctx.fillStyle = 'rgba(0, 255, 255, 0.3)'
    ctx.fillRect(
      width - 40,
      height - (squatDepthRef.current / 100) * height,
      30,
      (squatDepthRef.current / 100) * height,
    )

    ctx.fillStyle = 'white'
    ctx.fillText(`${Math.round(squatDepthRef.current)}%`, width - 35, height - 10)

    // Draw state text
    ctx.font = '20px Arial'
    ctx.fillStyle = 'white'
    ctx.fillText(`State: ${countingStateRef.current.toUpperCase()}`, 10, 30)
  }

  // Modified to only draw lower body connections
  const drawLowerBodyConnections = (ctx, keypoints) => {
    // Focus only on lower body connections
    const connections = [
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

    ctx.lineWidth = 3
    connections.forEach(([startName, endName]) => {
      const startPoint = keypointMap[startName]
      const endPoint = keypointMap[endName]

      // Only draw if both points are detected with sufficient confidence
      if (
        startPoint &&
        endPoint &&
        startPoint.score > confidenceThresholdRef.current &&
        endPoint.score > confidenceThresholdRef.current
      ) {
        ctx.beginPath()
        ctx.moveTo(startPoint.x, startPoint.y)
        ctx.lineTo(endPoint.x, endPoint.y)

        // Highlight hip-to-knee and knee-to-ankle connections
        if (
          (startName.includes('hip') && endName.includes('knee')) ||
          (startName.includes('knee') && endName.includes('ankle'))
        ) {
          ctx.strokeStyle = '#ffcc00' // Bright yellow for legs
          ctx.lineWidth = 4
        } else {
          ctx.strokeStyle = 'aqua'
          ctx.lineWidth = 3
        }

        ctx.stroke()
      }
    })
  }

  return { count: countSquats, draw: drawPose }
}
