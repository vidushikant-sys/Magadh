
import { NavLink } from 'react-router-dom'
import {
  Bot,
  CloudRain,
  FileText,
  LayoutDashboard,
  Map,
  Settings,
  Sprout,
  Stethoscope,
  Thermometer,
  Waves,
  Wheat
} from 'lucide-react'

import Logo from './Logo.jsx'

export const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/map', label: 'Bihar Satellite Map', icon: Map },
  { to: '/crop-health', label: 'Crop Health', icon: Sprout },
  { to: '/doctor', label: 'Crop Doctor', icon: Stethoscope },
  { to: '/flood', label: 'Flood Intelligence', icon: Waves },
  { to: '/rainfall', label: 'Rainfall Analytics', icon: CloudRain },
  { to: '/temperature', label: 'Temperature', icon: Thermometer },
  { to: '/advisory', label: 'Crop Advisory', icon: Wheat },
  { to: '/assistant', label: 'AI Kisan Assistant', icon: Bot },
  { to: '/reports', label: 'Reports', icon: FileText },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export default function Sidebar({ onNavigate }) {
  return (
    <nav
      className="flex h-full flex-col border-r border-white/5 bg-forest-800 text-white/90"
      aria-label="Main navigation"
    >
      <div className="flex items-center gap-3 px-4 py-5">
        <Logo />

        <div className="leading-tight">
          <p className="font-display text-[17px] font-bold tracking-wide text-white">
            MAGADHA
          </p>

          <p className="font-display text-[17px] font-bold tracking-wide text-saffron-400">
            ACRELYTICS
          </p>
        </div>
      </div>

      <p className="px-5 pb-3 text-xs text-white/70">
        From Ancient Roots to Intelligent Agriculture
      </p>

      <ul className="flex-1 space-y-1 overflow-y-auto px-3">
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={end}
              onClick={(event) => onNavigate?.(to, event)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-saffron-600 text-white shadow'
                    : 'text-white/85 hover:bg-white/10'
                }`
              }
            >
              <Icon size={20} strokeWidth={2} className="shrink-0" />
              {label}
            </NavLink>
          </li>
        ))}
      </ul>

      <div className="p-3">
        <div className="madhubani rounded-md opacity-90" aria-hidden="true" />

        <p className="mt-2 text-center font-display text-sm text-white/85">
          My Bihar, Prosperous Bihar
        </p>
      </div>
    </nav>
  )
}
