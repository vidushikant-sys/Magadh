import { useCallback, useEffect, useRef, useState } from 'react'

/** Runs an async loader whenever deps change. Returns {data, loading, error, reload}. Ignores stale responses. */
export function useApi(loader, deps, enabled = true) {
  const [state, setState] = useState({ data: null, loading: enabled, error: null })
  const run = useRef(0)
  const exec = useCallback(() => {
    const id = ++run.current
    setState((s) => ({ ...s, loading: true, error: null }))
    loader().then(
      (data) => id === run.current && setState({ data, loading: false, error: null }),
      (error) => id === run.current && setState({ data: null, loading: false, error }),
    )
  }, deps) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (enabled) exec() }, [exec, enabled])
  return { ...state, reload: exec }
}
