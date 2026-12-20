/* global BUILD_ID, ASSET_LIST */
const cacheName = 'fitflow-' + BUILD_ID
const shell = ASSET_LIST
self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(cacheName)
      await cache.addAll(shell.map((path) => new Request(path, { cache: 'reload' })))
      // Take over on the next navigation even if another FitFlow tab stays open.
      await self.skipWaiting()
    })(),
  )
})
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys())
        if (name.startsWith('fitflow-') && name !== cacheName) await caches.delete(name)
      await self.clients.claim()
    })(),
  )
})
self.addEventListener('fetch', (event) => {
  const request = event.request
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) return
  const path = request.mode === 'navigate' ? '/index.html' : url.pathname
  if (
    !shell.includes(path) &&
    !/^\/(bicep|front|pullup|pushup|shoulder|squat|lunges)\.(gif|webp)$/.test(path)
  )
    return
  event.respondWith(
    (async () => {
      const cache = await caches.open(cacheName)
      // Check the server for new HTML, keeping this build's offline shell
      // paired with its own hashed assets until the next worker installs.
      if (request.mode === 'navigate') {
        const controller = new AbortController()
        const timeout = setTimeout(() => controller.abort(), 4000)
        try {
          const html = await fetch('/index.html', { cache: 'no-cache', signal: controller.signal })
          if (html.ok && html.headers.get('content-type')?.includes('text/html')) return html
        } catch {
          // Offline or slow connection. Use the precached shell below.
        } finally {
          clearTimeout(timeout)
        }
      }
      const cached = await cache.match(path)
      if (cached) return cached
      const response = await fetch(request)
      if (response.ok) await cache.put(path, response.clone()).catch(() => {})
      return response
    })(),
  )
})
