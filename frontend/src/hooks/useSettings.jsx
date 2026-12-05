import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { applyTheme, DEFAULT_THEME } from '../utils/theme.js'

const KEY = 'magadha.settings.v1'
const defaults = { mode: 'default', ...DEFAULT_THEME } // mode: default (server setting) | demo | live
const Ctx = createContext(null)

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(() => {
    try { return { ...defaults, ...JSON.parse(localStorage.getItem(KEY) || '{}') } } catch { return defaults }
  })
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(settings)) } catch { /* storage unavailable */ } }, [settings])
  // Apply colours whenever theme/accent change; follow the OS setting live when theme === 'system'.
  useEffect(() => {
    applyTheme(settings)
    if (settings.theme !== 'system' || !window.matchMedia) return undefined
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const on = () => applyTheme(settings)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [settings.theme, settings.accent, settings.art]) // eslint-disable-line react-hooks/exhaustive-deps
  const value = useMemo(() => ({ settings, update: (patch) => setSettings((s) => ({ ...s, ...patch })) }), [settings])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useSettings = () => useContext(Ctx)
