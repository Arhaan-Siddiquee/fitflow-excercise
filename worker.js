/* global BUILD_ID, ASSET_LIST */
const cacheName = 'fitflow-' + BUILD_ID
const shell = ASSET_LIST
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(cacheName).then((cache) => cache.addAll(shell)))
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
      const cached = await cache.match(path)
      if (cached) return cached
      const response = await fetch(request)
      if (response.ok) await cache.put(path, response.clone()).catch(() => {})
      return response
    })(),
  )
})
