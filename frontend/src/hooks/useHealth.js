import { api } from '../services/api.js'
import { useApi } from './useApi.js'
import { useSettings } from './useSettings.jsx'

export function useHealth() {
  const { settings } = useSettings()
  const h = useApi(() => api.health(), [])
  const effectiveMode = settings.mode === 'default' ? h.data?.default_mode : settings.mode
  return { ...h, effectiveMode }
}
