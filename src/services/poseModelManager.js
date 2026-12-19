export function modelManager(load, idle = 60000) {
  let current, owner, timer
  let queue = Promise.resolve()
  function serial(fn) {
    const work = queue.then(fn)
    queue = work.catch(() => {})
    return work
  }
  function dispose() {
    const old = current
    current = null
    old?.detector.dispose()
  }
  return function acquire() {
    clearTimeout(timer)
    const token = (owner = Symbol())
    const ready = serial(async () => {
      if (owner !== token) return
      if (!current) {
        const start = performance.now()
        current = await load()
        performance.clearMeasures('FitFlow initialization')
        performance.measure('FitFlow initialization', { start })
      }
      current.detector.reset()
      return current
    })
    return {
      ready,
      estimate(video) {
        return serial(async () => {
          if (owner !== token) return
          const start = performance.now()
          try {
            return await current.detector.estimatePoses(video)
          } catch (error) {
            dispose()
            throw error
          } finally {
            performance.clearMeasures('FitFlow inference')
            performance.measure('FitFlow inference', { start })
          }
        })
      },
      release() {
        if (owner !== token) return
        owner = null
        timer = setTimeout(
          () =>
            serial(() => {
              if (!owner) dispose()
            }),
          idle,
        )
      },
    }
  }
}
export const acquire = modelManager(async () => (await import('./moveNet.js')).load())
