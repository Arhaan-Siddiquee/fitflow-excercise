let active
let pending = Promise.resolve()
export function camera(video, choice, ended) {
  active?.stop()
  let stream,
    closed = false
  function stop() {
    closed = true
    stream?.getTracks().forEach((track) => track.stop())
    if (active?.stop === stop) {
      video.srcObject = null
      active = null
    }
  }
  const ready = pending.then(async () => {
    if (closed) return
    const media = navigator.mediaDevices
    if (!media?.getUserMedia) throw Error('Camera unavailable. Use HTTPS or localhost.')
    const selection = choice.startsWith('id:')
      ? { deviceId: { exact: choice.slice(3) } }
      : { facingMode: { ideal: choice } }
    stream = await media.getUserMedia({
      audio: false,
      video: {
        ...selection,
        width: { ideal: 640, max: 960 },
        height: { ideal: 480, max: 720 },
        frameRate: { ideal: 24, max: 30 },
      },
    })
    if (closed) {
      stop()
      return
    }
    stream.getVideoTracks()[0].addEventListener(
      'ended',
      () => {
        if (!closed) ended()
      },
      { once: true },
    )
    video.srcObject = stream
    await video.play()
  })
  pending = ready.catch(() => {})
  return (active = { ready, stop })
}
