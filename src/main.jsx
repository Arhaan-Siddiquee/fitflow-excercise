import '@fontsource-variable/manrope'
import { refresh } from './storage'
import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import './index.css'

refresh()
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
)
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener(
    'load',
    () =>
      navigator.serviceWorker
        .register('/sw.js')
        .catch((error) => console.warn('Offline shell unavailable', error)),
    { once: true },
  )
}
