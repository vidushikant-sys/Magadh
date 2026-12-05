import { api } from '../services/api.js'
import { useApi } from './useApi.js'

let cached = null
export function useBoundaries() {
  return useApi(async () => { if (!cached) cached = await api.boundaries(); return cached }, [])
}
