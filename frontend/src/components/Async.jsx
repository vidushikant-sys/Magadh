import { ErrorBox, Loading } from './StateViews.jsx'

/** Renders loading / error / content for a useApi state. */
export default function Async({ state, children, label, minHeight }) {
  if (state.loading) return <div style={{ minHeight }}><Loading label={label} /></div>
  if (state.error) return <ErrorBox error={state.error} onRetry={state.reload} />
  if (!state.data) return null
  return children(state.data)
}
