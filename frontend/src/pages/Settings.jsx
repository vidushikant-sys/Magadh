import { Check, Monitor, Moon, Sun } from 'lucide-react'
import PageHeader from '../components/PageHeader.jsx'
import Card from '../components/Card.jsx'
import { Segmented } from '../components/Controls.jsx'
import { useSettings } from '../hooks/useSettings.jsx'
import { ACCENTS } from '../utils/theme.js'

const THEMES = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'Auto', icon: Monitor },
]

// Preview swatch: primary colour with the secondary highlight, taken from the same hue table the theme engine uses.
const swatch = (a) => `linear-gradient(135deg, hsl(${a.p[0]} ${a.p[1]}% 32%) 0 58%, hsl(${a.s[0]} ${a.s[1]}% 52%) 58% 100%)`

export default function Settings() {
  const { settings, update } = useSettings()
  return (
    <div className="max-w-3xl">
      <PageHeader title="Settings" subtitle="Make Magadha Acrelytics look the way you like. Changes apply instantly and are remembered." />
      <div className="space-y-4">
        <Card title="Appearance">
          <p className="mb-2 text-sm font-semibold text-ink">Theme</p>
          <div className="inline-flex rounded-lg border border-forest-200 bg-surface p-0.5" role="group" aria-label="Theme">
            {THEMES.map(({ value, label, icon: Icon }) => (
              <button key={value} onClick={() => update({ theme: value })} aria-pressed={settings.theme === value}
                className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${settings.theme === value ? 'bg-forest-700 text-white' : 'text-brand hover:bg-forest-50'}`}>
                <Icon size={15} />{label}
              </button>
            ))}
          </div>

          <p className="mb-2 mt-5 text-sm font-semibold text-ink">Colour</p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4" role="group" aria-label="Accent colour">
            {Object.entries(ACCENTS).map(([key, a]) => {
              const on = settings.accent === key
              return (
                <button key={key} onClick={() => update({ accent: key })} aria-pressed={on}
                  className={`swatch flex items-center gap-2.5 rounded-xl border p-2 text-left text-xs font-semibold text-ink ${on ? 'border-forest-500 bg-forest-50 ring-2 ring-forest-500/40' : 'border-line bg-surface hover:border-forest-200'}`}>
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-white shadow-inner" style={{ background: swatch(a) }}>{on && <Check size={16} strokeWidth={3} />}</span>
                  <span className="leading-tight">{a.label}</span>
                </button>
              )
            })}
          </div>

          <label className="mt-5 flex cursor-pointer items-start gap-3 text-sm">
            <input type="checkbox" className="mt-1 h-4 w-4 accent-forest-600" checked={settings.art !== false} onChange={(e) => update({ art: e.target.checked })} />
            <span><span className="font-semibold text-ink">Madhubani &amp; monument background</span><br /><span className="text-xs text-muted">Shows Madhubani patterns and Bihar’s monuments behind the pages. Turn off for a plain background.</span></span>
          </label>
        </Card>

        <Card title="Data">
          <Segmented label="Data mode" value={settings.mode} onChange={(v) => update({ mode: v })} options={[{ value: 'default', label: 'Automatic' }, { value: 'demo', label: 'Demo data' }, { value: 'live', label: 'Live satellite data' }]} />
          <p className="mt-2 text-xs text-muted">Demo data is for exploring the screens. Live data comes from satellites through Google Earth Engine.</p>
        </Card>

      </div>
    </div>
  )
}
