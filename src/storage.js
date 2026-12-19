const defaults = {
  profile: {
    name: '',
    goal: 'maintenance',
    dietType: 'balanced',
    weight: 70,
    height: 175,
    age: 30,
    gender: 'male',
    activityLevel: 'moderate',
  },
  days: {},
  workouts: {},
  favourites: {},
  goals: {},
  plans: {},
}
let snapshot = { ...defaults, loading: true, error: '' }
const listeners = new Set()
export const read = () => snapshot
export function subscribe(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}
function publish(change) {
  snapshot = { ...snapshot, ...change }
  listeners.forEach((fn) => fn())
}
export function day(d = new Date()) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-')
}
let db, opening
function connect() {
  if (db) return Promise.resolve(db)
  if (!opening)
    opening = new Promise((resolve, reject) => {
      const request = indexedDB.open('fitflow', 1)
      request.onupgradeneeded = (e) => {
        if (e.oldVersion < 1) request.result.createObjectStore('records')
      }
      request.onblocked = () =>
        publish({ loading: false, error: 'Close other FitFlow tabs and reload to finish upgrading storage.' })
      request.onerror = () => reject(request.error)
      request.onsuccess = () => {
        db = request.result
        db.onversionchange = () => {
          db.close()
          db = null
          publish({ error: 'Storage upgraded in another tab. Reload this page.' })
        }
        db.onclose = () => {
          db = null
        }
        resolve(db)
      }
    }).finally(() => {
      opening = null
    })
  return opening
}
export async function refresh() {
  try {
    const connection = await connect()
    const values = {}
    await new Promise((resolve, reject) => {
      const tx = connection.transaction('records')
      for (const key in defaults) {
        const request = tx.objectStore('records').get(key)
        request.onsuccess = () => {
          values[key] = request.result ?? defaults[key]
        }
      }
      tx.oncomplete = resolve
      tx.onabort = () => reject(tx.error)
    })
    publish({ ...values, loading: false, error: '' })
  } catch {
    publish({
      loading: false,
      error:
        'Cannot read local data. Enable browser storage and reload. Displayed defaults may be incomplete.',
    })
  }
}
let channel
if (typeof window !== 'undefined' && window.BroadcastChannel) {
  channel = new BroadcastChannel('fitflow-updates')
  channel.onmessage = refresh
}
export async function update(key, change) {
  try {
    const connection = await connect()
    let value
    await new Promise((resolve, reject) => {
      const tx = connection.transaction('records', 'readwrite')
      const store = tx.objectStore('records')
      const request = store.get(key)
      request.onsuccess = () => {
        try {
          value = change(request.result ?? defaults[key])
          store.put(value, key)
        } catch (error) {
          tx.abort()
          reject(error)
        }
      }
      tx.oncomplete = resolve
      tx.onabort = () => reject(tx.error)
    })
    publish({ [key]: value, error: '' })
    channel?.postMessage(key)
    return true
  } catch (error) {
    publish({
      error:
        'Changes were not saved. Check browser storage permissions and free space. ' + (error?.name || ''),
    })
    return false
  }
}
export const write = (key, value) => update(key, () => value)
export const remove = (key, id) =>
  update(key, (map) => {
    const copy = { ...map }
    delete copy[id]
    return copy
  })
