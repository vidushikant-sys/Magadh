
import { Menu, Moon, Sun, WifiOff } from 'lucide-react'
import DataBadge from './DataBadge.jsx'
import { useHealth } from '../hooks/useHealth.js'
import { useSettings } from '../hooks/useSettings.jsx'
import { resolveDark } from '../utils/theme.js'

export default function Header({ onMenu }) {
  const { data, error, effectiveMode } = useHealth()
  const { settings, update } = useSettings()
  const dark = resolveDark(settings.theme)

  return (
    <header className="relative isolate mb-5 min-h-[115px] overflow-hidden rounded-2xl border border-green-900/10 bg-[#fffdf7] shadow-md dark:bg-slate-950">

      {/* Bihar Monuments Image - Right Side */}
      <div className="absolute inset-y-0 right-0 w-[72%] overflow-hidden">
        <img
          src="/images/bihar-monuments.webp"
          alt="Historic monuments of Bihar"
          className="h-full w-full object-cover object-center"
        />
      </div>

      {/* Gradient for text readability */}
      <div className="absolute inset-0 z-0 h-full w-full object-cover object-center opacity-60" />
      

      {/* Tricolor Top Border */}
      <div className="tricolor-bar absolute left-0 right-0 top-0 z-30" />

      {/* Header Content */}
      <div className="relative z-20 flex min-h-[115px] items-center gap-3 px-4 py-4 sm:px-6">

        {/* Mobile Menu */}
        <button
          className="btn-ghost !p-2 lg:hidden"
          onClick={onMenu}
          aria-label="Open menu"
        >
          <Menu size={20} />
        </button>

        {/* Heading */}
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-xl font-extrabold text-brand sm:text-2xl">
            Welcome to Bihar
          </h1>

          <p className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-300 sm:text-sm">
            Let's grow a smarter and greener Bihar 
          </p>

          <p className="mt-2 hidden text-[10px] font-bold tracking-[0.18em] text-green-800 dark:text-green-300 sm:block">
            HERITAGE • INNOVATION • AGRICULTURE
          </p>
        </div>

        {/* Live Data Status */}
        <div className="relative z-20 flex shrink-0 items-center gap-2">

          {error ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-2.5 py-1.5 text-xs font-bold text-red-800 dark:bg-red-950/70 dark:text-red-200">
              <WifiOff size={14} />
              <span className="hidden sm:inline">Backend offline</span>
            </span>
          ) : (
            <DataBadge mode={effectiveMode} />
          )}

          {data && effectiveMode === 'live' && !data.earth_engine?.ready && (
            <span className="hidden rounded-full bg-red-100 px-2.5 py-1 text-xs font-bold text-red-800 sm:inline">
              Earth Engine not connected
            </span>
          )}

          {/* Dark Mode */}
          <button
            className="btn-ghost !p-2"
            onClick={() => update({ theme: dark ? 'light' : 'dark' })}
            aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
            title={dark ? 'Light theme' : 'Dark theme'}
          >
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>

        </div>
      </div>
    </header>
  )
}
