
import { useEffect, useRef, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from '../components/Sidebar.jsx'
import Header from '../components/Header.jsx'
import MadhubaniBorder from '../components/MadhubaniBorder.jsx'
import BiharBackdrop from '../components/BiharBackdrop.jsx'

export default function AppLayout() {
  const [open, setOpen] = useState(false)
  const [flagTransition, setFlagTransition] = useState(false)

  const { pathname } = useLocation()
  const previousPath = useRef(pathname)

  // Close sidebar and scroll to top
  useEffect(() => {
    setOpen(false)
    window.scrollTo(0, 0)
  }, [pathname])

  // Indian flag page transition
  useEffect(() => {
    if (previousPath.current === pathname) return

    previousPath.current = pathname
    setFlagTransition(true)

    const timer = window.setTimeout(() => {
      setFlagTransition(false)
    }, 1400)

    return () => window.clearTimeout(timer)
  }, [pathname])

  return (
    <div className="relative flex min-h-full">

      <BiharBackdrop />

      {/* Indian Flag Transition */}
      {flagTransition && (
        <div className="flag-transition" aria-hidden="true">

          <div className="flag-split">

            <div className="flag-half flag-half-left" />

            <div className="flag-half flag-half-right" />

            <div className="flag-chakra" />

          </div>

        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="relative z-20 hidden w-64 shrink-0 lg:block">
        <div className="fixed inset-y-0 w-64">
          <Sidebar />
        </div>
      </aside>

      {/* Mobile Sidebar */}
      {open && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setOpen(false)}
          />

          <div className="absolute inset-y-0 left-0 w-72 max-w-[85%]">
            <Sidebar onNavigate={() => setOpen(false)} />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="relative z-10 flex min-w-0 flex-1 flex-col">

        <Header onMenu={() => setOpen(true)} />

        <main className="page-enter flex-1 px-4 py-5 sm:px-6">
          <Outlet />
        </main>

        <footer>
          <p className="px-6 py-3 text-center text-xs text-faint">
            MAGADHA ACRELYTICS · Satellite estimates are indicative and not official government data.
          </p>

          <MadhubaniBorder />
        </footer>

      </div>
    </div>
  )
}
