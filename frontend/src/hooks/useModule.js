import { api } from '../services/api.js'
import { useSettings } from './useSettings.jsx'
import { useApi } from './useApi.js'

/** Loads one satellite module (ndvi | rainfall | temperature | flood) with the user's data-mode preference. */
export function useModule(name, { start, end, district, refStart, refEnd } = {}, enabled = true) {
  const { settings } = useSettings()
  return useApi(
    () => api.module(name, { mode: settings.mode, start, end, district, ref_start: refStart, ref_end: refEnd }),
    [name, settings.mode, start, end, district, refStart, refEnd],
    enabled,
  )
}
