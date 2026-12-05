import MonumentSkyline from './MonumentSkyline.jsx'

// Fixed, non-interactive page background: Madhubani motif wash + the monument skyline. Hidden when "Background art" is off.
export default function BiharBackdrop() {
  return (
    <div className="bihar-backdrop pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      <div className="madhubani-wash absolute inset-0" />
      <MonumentSkyline className="absolute bottom-0 left-0 h-auto w-full min-w-[900px] opacity-[.14] dark:opacity-[.2]" />
    </div>
  )
}
