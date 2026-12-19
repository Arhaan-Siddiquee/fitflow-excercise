import { useSyncExternalStore } from 'react'
import { subscribe, read } from './storage'
export const useData = () => useSyncExternalStore(subscribe, read)
function listen(fn) {
  window.addEventListener('online', fn)
  window.addEventListener('offline', fn)
  return () => {
    window.removeEventListener('online', fn)
    window.removeEventListener('offline', fn)
  }
}
export const useOnline = () => useSyncExternalStore(listen, () => navigator.onLine)
