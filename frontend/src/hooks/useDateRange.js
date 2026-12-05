import { useState } from 'react'
import { daysAgo } from '../utils/format.js'

export function useDateRange(days = 180) {
  const [range, setRange] = useState({ start: daysAgo(days), end: daysAgo(0) })
  return [range, setRange]
}
