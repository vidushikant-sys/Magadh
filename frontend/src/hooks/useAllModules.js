import { useMemo } from 'react'
import { useModule } from './useModule.js'
import { joinDistricts } from '../utils/risk.js'
import { daysAgo } from '../utils/format.js'

/** Loads NDVI, rainfall, temperature (selected range) and flood (event window = 24 days ending at range end). */
export function useAllModules({ start, end }, enabled = true) {
  const floodStart = new Date(new Date(end).getTime() - 24 * 864e5).toISOString().slice(0, 10)
  const ndvi = useModule('ndvi', { start, end }, enabled)
  const rainfall = useModule('rainfall', { start, end }, enabled)
  const temperature = useModule('temperature', { start, end }, enabled)
  const flood = useModule('flood', { start: floodStart, end }, enabled)
  const rows = useMemo(() => joinDistricts({ ndvi: ndvi.data, flood: flood.data, temperature: temperature.data, rainfall: rainfall.data }),
    [ndvi.data, flood.data, temperature.data, rainfall.data])
  const mode = ndvi.data?.mode || rainfall.data?.mode || temperature.data?.mode || flood.data?.mode
  return { ndvi, rainfall, temperature, flood, rows, mode, loading: ndvi.loading || rainfall.loading || temperature.loading || flood.loading, floodStart, daysAgo }
}
