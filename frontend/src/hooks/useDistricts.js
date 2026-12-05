import { api } from '../services/api.js'
import { useApi } from './useApi.js'

export function useDistricts() {
  const { data } = useApi(() => api.districts(), [])
  return data?.districts || []
}
