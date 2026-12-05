import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import 'leaflet/dist/leaflet.css'
import './styles/index.css'
import App from './App.jsx'
import { SettingsProvider } from './hooks/useSettings.jsx'
import { applyTheme, DEFAULT_THEME } from './utils/theme.js'

try { applyTheme({ ...DEFAULT_THEME, ...JSON.parse(localStorage.getItem('magadha.settings.v1') || '{}') }) } catch { applyTheme(DEFAULT_THEME) } // no flash of the wrong theme

// Offline support: remember the app so it opens without internet, then pre-load the Crop Doctor page while the phone is idle.
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => { /* offline support is optional */ })
    const warm = () => import('./pages/CropDoctor.jsx').catch(() => {})
    ;('requestIdleCallback' in window ? window.requestIdleCallback(warm, { timeout: 5000 }) : setTimeout(warm, 3000))
  })
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <SettingsProvider>
        <App />
      </SettingsProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
