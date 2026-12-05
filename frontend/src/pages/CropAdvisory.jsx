import { useState } from 'react'
import { CalendarDays, Wheat } from 'lucide-react'
import PageHeader from '../components/PageHeader.jsx'
import Card from '../components/Card.jsx'
import Notice from '../components/Notice.jsx'
import DataBadge from '../components/DataBadge.jsx'
import { DistrictSelect } from '../components/Controls.jsx'
import { Loading } from '../components/StateViews.jsx'
import { useAllModules } from '../hooks/useAllModules.js'
import { useDateRange } from '../hooks/useDateRange.js'
import { useDistricts } from '../hooks/useDistricts.js'
import { CROPS, MONTHS } from '../utils/cropCalendar.js'
import { fmt, keyOf } from '../utils/format.js'
import { ndviClass } from '../utils/risk.js'

function advise(row) {
  const out = []
  if (!row) return out
  if (row.flood_pct != null && row.flood_pct >= 3) out.push({ tone: 'red', title: 'Flood / waterlogging recovery', text: `Satellite estimate shows about ${fmt(row.flood_pct, 1)}% of the district newly under water. Drain standing water from fields as soon as it is safe, avoid heavy machinery on saturated soil, and re-check seedlings for survival before re-sowing. Report crop loss to the block agriculture office / insurer quickly (reporting windows are short; confirm current rules).` })
  else if (row.flood_pct != null && row.flood_pct >= 1) out.push({ tone: 'amber', title: 'Watch low-lying fields', text: `A small share (${fmt(row.flood_pct, 1)}%) of the district shows new water. Check drainage channels in low-lying plots.` })
  if (row.ndvi != null && row.ndvi < 0.3) out.push({ tone: 'amber', title: 'Low greenness', text: 'Low NDVI can mean fallow, freshly sown or harvested land, or stressed crop. NDVI cannot tell which: walk the field and check before acting.' })
  if (row.ndvi != null && row.ndvi >= 0.5) out.push({ tone: 'green', title: 'Healthy greenness overall', text: `District-average NDVI is ${fmt(row.ndvi, 2)} (${ndviClass(row.ndvi)}). Individual fields can still differ.` })
  if (row.lst_c != null && row.lst_c >= 38) out.push({ tone: 'amber', title: 'High surface heat', text: 'Irrigate in early morning or evening, mulch where possible, and avoid spraying in the heat of the day.' })
  if (!out.length) out.push({ tone: 'green', title: 'No stress signals in the selected indicators', text: 'Indicators do not show flood, heat or very low greenness for this district in the chosen window. Keep routine field checks.' })
  return out
}

export default function CropAdvisory() {
  const [range] = useDateRange(90)
  const [district, setDistrict] = useState('')
  const names = useDistricts()
  const m = useAllModules(range)
  const row = district ? m.rows.find((r) => r.key === keyOf(district)) : null
  const month = new Date().getMonth() + 1
  const tones = { red: 'border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 text-rose-900 dark:text-rose-200', amber: 'border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200', green: 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200' }

  return (
    <div>
      <PageHeader title="Crop Advisory" subtitle="Season guide for common Bihar crops plus rule-based alerts from satellite indicators.">
        <DataBadge mode={m.mode} />
        <DistrictSelect districts={names} value={district} onChange={setDistrict} allLabel="Choose district" />
      </PageHeader>
      <Notice title="General guidance">The crop calendar is general reference information, not satellite data. Sowing dates vary by variety, district and rainfall. Confirm with your Krishi Vigyan Kendra, Bihar Agricultural University or block agriculture officer. Kisan Call Centre: 1800-180-1551.</Notice>
      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Card title={district ? `Alerts for ${district}` : 'District alerts'} icon={Wheat}>
          {!district ? <p className="text-sm text-faint">Choose a district to see advice from its latest NDVI, flood and temperature indicators.</p>
            : m.loading ? <Loading /> : !row ? <p className="text-sm text-faint">No indicator data available for this district.</p> : (
              <ul className="space-y-2">{advise(row).map((a) => <li key={a.title} className={`rounded-xl border p-3 text-sm ${tones[a.tone]}`}><p className="font-semibold">{a.title}</p><p className="mt-0.5">{a.text}</p></li>)}</ul>)}
          {district && m.mode === 'demo' && <p className="mt-2 text-xs font-bold text-amber-800 dark:text-amber-200">Alerts above are based on DEMO DATA.</p>}
        </Card>
        <Card title="Seasonal crop calendar" icon={CalendarDays} className="xl:col-span-2">
          <div className="space-y-3">
            {CROPS.map((c) => (
              <div key={c.name} className="rounded-xl border border-forest-100 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-brand">{c.name}</p>
                  <div className="flex gap-1.5 text-xs">
                    {c.sow.includes(month) && <span className="rounded-full bg-saffron-100 px-2 py-0.5 font-bold text-saffron-600">Sowing window now</span>}
                    {c.harvest.includes(month) && <span className="rounded-full bg-forest-100 px-2 py-0.5 font-bold text-brand">Harvest window now</span>}
                  </div>
                </div>
                <div className="mt-2 grid grid-cols-12 gap-0.5" aria-label={`${c.name} calendar`}>
                  {MONTHS.map((mn, i) => {
                    const sow = c.sow.includes(i + 1), har = c.harvest.includes(i + 1)
                    return <div key={mn} className={`rounded py-1 text-center text-[10px] font-semibold ${sow && har ? 'bg-gradient-to-r from-saffron-400 to-forest-500 text-white' : sow ? 'bg-saffron-400 text-white' : har ? 'bg-forest-500 text-white' : 'bg-slate-100 text-faint'} ${i + 1 === month ? 'ring-2 ring-slate-700' : ''}`}>{mn}</div>
                  })}
                </div>
                <p className="mt-2 text-xs text-muted">{c.note}</p>
              </div>))}
            <p className="text-xs text-faint"><span className="font-bold text-saffron-600">Saffron</span> = sowing/planting, <span className="font-bold text-brand-soft">green</span> = harvest, outlined = current month.</p>
          </div>
        </Card>
      </div>
    </div>
  )
}
