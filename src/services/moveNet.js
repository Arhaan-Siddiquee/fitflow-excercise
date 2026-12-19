import * as tf from '@tensorflow/tfjs-core'
import '@tensorflow/tfjs-backend-webgl'
import '@tensorflow/tfjs-backend-cpu'
import { createDetector, SupportedModels, movenet } from '@tensorflow-models/pose-detection'

const key = 'indexeddb://fitflow-lightning-v4'
const url = 'https://tfhub.dev/google/tfjs-model/movenet/singlepose/lightning/4/model.json?tfjs-format=file'
const create = (modelUrl) =>
  createDetector(SupportedModels.MoveNet, {
    modelUrl,
    modelType: movenet.modelType.SINGLEPOSE_LIGHTNING,
    enableSmoothing: true,
  })

function softwareRenderer() {
  const { gl } = tf.backend().getGPGPUContext()
  const debug = gl.getExtension('WEBGL_debug_renderer_info')
  return (
    debug &&
    /swiftshader|llvmpipe|softpipe|software rasterizer/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL))
  )
}

async function initialize() {
  for (const backend of ['webgl', 'wasm', 'cpu']) {
    try {
      if (backend === 'webgl' && !tf.env().getBool('HAS_WEBGL')) continue
      if (backend === 'wasm') await import('./wasm.js')
      if (tf.findBackendFactory(backend) && (await tf.setBackend(backend))) {
        await tf.ready()
        if (backend === 'webgl' && softwareRenderer()) {
          tf.removeBackend('webgl')
          continue
        }
        return backend
      }
    } catch (error) {
      console.warn(backend, error)
    }
  }
  throw Error('No usable TensorFlow backend')
}

export async function load() {
  const backend = await initialize()
  try {
    const detector = await create(key)
    return { detector, backend, source: 'cached' }
  } catch {
    if (!navigator.onLine) throw Error('MoveNet is unavailable offline. Connect once to cache it.')
  }
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 45000)
  try {
    const artifacts = await tf.io
      .browserHTTPRequest(url, { requestInit: { signal: controller.signal } })
      .load()
    const detector = await create(tf.io.fromMemory(artifacts))
    let source = 'online only'
    try {
      await tf.io.getSaveHandlers(key)[0].save(artifacts)
      source = 'downloaded and cached'
    } catch (error) {
      console.warn('Could not cache model', error)
    }
    return { detector, backend, source }
  } catch (error) {
    throw Error('Unable to load MoveNet. Check your connection and retry. ' + error.message)
  } finally {
    clearTimeout(timeout)
  }
}
