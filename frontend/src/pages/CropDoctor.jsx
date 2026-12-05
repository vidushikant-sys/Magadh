import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Camera, Image as ImageIcon, ListChecks, Loader2, Wifi, WifiOff } from 'lucide-react'
import PageHeader from '../components/PageHeader.jsx'
import Card from '../components/Card.jsx'
import Notice from '../components/Notice.jsx'
import { Segmented, DistrictSelect } from '../components/Controls.jsx'
import ResultCard from '../components/doctor/ResultCard.jsx'
import SavedChecks from '../components/doctor/SavedChecks.jsx'
import { CROPS } from '../data/cropProblems.js'
import { api } from '../services/api.js'
import { useHealth } from '../hooks/useHealth.js'
import { useOnline } from '../hooks/useOnline.js'
import { useAllModules } from '../hooks/useAllModules.js'
import { useDateRange } from '../hooks/useDateRange.js'
import { useDistricts } from '../hooks/useDistricts.js'
import { compressImage, kb } from '../utils/imageCompress.js'
import { listCases, newCaseId, removeCase, saveCase } from '../utils/caseStore.js'
import { rankProblems, symptomsForCrop, toResult } from '../utils/diagnose.js'
import { fmt, keyOf } from '../utils/format.js'

const cropLabelOf = (id) => CROPS.find((c) => c.id === id)?.label || ''

/** Short, factual hint for the AI. Satellite numbers are only a weak signal and may be demo data. */
function buildContext({ district, row, mode }) {
  const parts = [`Month: ${new Date().toLocaleString('en-IN', { month: 'long' })}.`]
  if (district) parts.push(`District: ${district}, Bihar.`)
  if (row) {
    const bits = []
    if (row.ndvi != null) bits.push(`greenness (NDVI) ${fmt(row.ndvi, 2)}`)
    if (row.flood_pct != null) bits.push(`new water cover ${fmt(row.flood_pct, 1)}%`)
    if (row.lst_c != null) bits.push(`land surface temperature ${fmt(row.lst_c, 0)} C`)
    if (bits.length) parts.push(`Satellite indicators for the district${mode === 'demo' ? ' (DEMO DATA)' : ''}: ${bits.join(', ')}.`)
  }
  return parts.join(' ')
}

export default function CropDoctor() {
  const online = useOnline()
  const { data: health } = useHealth()
  const [cropId, setCropId] = useState('')
  const [tab, setTab] = useState('photo')
  const [photo, setPhoto] = useState(null)
  const [photoBusy, setPhotoBusy] = useState(false)
  const [photoError, setPhotoError] = useState('')
  const [notes, setNotes] = useState('')
  const [picked, setPicked] = useState([])
  const [busyId, setBusyId] = useState('')
  const [shown, setShown] = useState(null) // { result, cropLabel, thumb }
  const [message, setMessage] = useState(null) // { kind, title, text, offerSymptoms }
  const [cases, setCases] = useState([])
  const camRef = useRef(null)
  const galRef = useRef(null)
  const resultRef = useRef(null)
  const syncing = useRef(false)

  const [range] = useDateRange(90)
  const [district, setDistrict] = useState('')
  const names = useDistricts()
  const sat = useAllModules(range, Boolean(district))
  const row = district ? sat.rows.find((r) => r.key === keyOf(district)) : null
  const context = useMemo(() => buildContext({ district, row, mode: sat.mode }), [district, row, sat.mode])

  const aiReady = health ? health.gemini_configured : true
  const refresh = useCallback(async () => setCases(await listCases()), [])
  useEffect(() => { refresh() }, [refresh])
  useEffect(() => { if (!online) setTab((t) => (t === 'photo' && !photo ? 'symptoms' : t)) }, [online]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setPicked([]) }, [cropId])
  const reveal = (next) => { setShown(next); setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50) }

  /** Send one saved case to the AI. Keeps it queued when the network or server is the problem. */
  const runCase = useCallback(async (c) => {
    setBusyId(c.id)
    try {
      const r = await api.cropDoctor({ image_base64: c.image, mime_type: c.mime, crop: c.cropLabel || undefined, notes: c.notes || undefined, context: c.context || undefined })
      const done = { ...c, status: 'done', error: '', result: { ...r.result, source: 'ai' }, doneAt: Date.now() }
      await saveCase(done)
      return { ok: true, case: done }
    } catch (e) {
      const retryLater = e.status === 0 || e.status === 429 || e.status === 502 || e.status === 503
      const failed = { ...c, status: retryLater ? 'queued' : 'error', error: e.message || 'Request failed' }
      await saveCase(failed)
      return { ok: false, case: failed, stop: retryLater, error: e }
    } finally { setBusyId('') }
  }, [])

  /** When the network is back, send every photo that was saved while offline. */
  const syncQueued = useCallback(async () => {
    if (syncing.current || !navigator.onLine) return
    syncing.current = true
    let finished = 0
    try {
      const queued = (await listCases()).filter((c) => c.status === 'queued').reverse()
      for (const c of queued) {
        const out = await runCase(c)
        if (out.ok) finished++
        if (out.stop) break
      }
    } finally {
      syncing.current = false
      await refresh()
      if (finished) setMessage({ kind: 'info', title: 'Saved photos checked', text: `${finished} photo${finished > 1 ? 's' : ''} saved earlier ${finished > 1 ? 'were' : 'was'} checked. Open ${finished > 1 ? 'them' : 'it'} under "Saved on this phone".` })
    }
  }, [runCase, refresh])
  useEffect(() => { if (online) syncQueued() }, [online, syncQueued])

  async function onFile(file) {
    if (!file) return
    setPhotoError(''); setPhotoBusy(true); setMessage(null)
    try { setPhoto(await compressImage(file)) } catch (e) { setPhoto(null); setPhotoError(e.message) } finally { setPhotoBusy(false) }
  }

  async function checkPhoto() {
    if (!photo) return
    setMessage(null)
    const c = { id: newCaseId(), createdAt: Date.now(), cropLabel: cropLabelOf(cropId), notes: notes.trim(), context, image: photo.base64, mime: photo.mime, status: 'queued', error: '', result: null }
    await saveCase(c); await refresh()
    if (!navigator.onLine) {
      setMessage({ kind: 'info', title: 'Saved on your phone', text: 'You are offline. This photo is saved and will be checked automatically when internet returns. You can use the symptom check right now.', offerSymptoms: true })
      return
    }
    const out = await runCase(c); await refresh()
    if (out.ok) { reveal({ result: out.case.result, cropLabel: out.case.cropLabel, thumb: photo.dataUrl }); setPhoto(null); setNotes('') }
    else if (out.stop) setMessage({ kind: 'warn', title: 'Network or server problem', text: `${out.error.message} Your photo is saved and will be retried automatically.`, offerSymptoms: true })
    else setMessage({ kind: 'warn', title: 'This photo could not be checked', text: out.error.message, offerSymptoms: true })
  }

  function checkSymptoms() {
    const ranked = rankProblems(cropId || 'other', picked)
    reveal({ result: toResult(cropLabelOf(cropId) || 'Crop', ranked), cropLabel: cropLabelOf(cropId), thumb: null })
  }

  const groups = useMemo(() => symptomsForCrop(cropId || 'other'), [cropId])
  const toggle = (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))
  const openSaved = (c) => reveal({ result: c.result, cropLabel: c.cropLabel, thumb: `data:${c.mime};base64,${c.image}` })
  async function deleteSaved(c) { await removeCase(c.id); await refresh() }

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader title="Crop Doctor" subtitle="Check a sick crop from a photo or by ticking what you see. Light on data, and it keeps working with weak or no internet.">
        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${online ? 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200' : 'bg-amber-100 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200'}`}>
          {online ? <Wifi size={14} /> : <WifiOff size={14} />}{online ? 'Online' : 'Offline mode'}
        </span>
      </PageHeader>

      {!online && <div className="mb-3"><Notice kind="warn" title="No internet right now">The symptom check works fully offline. Photos are saved on your phone and checked automatically when the network returns.</Notice></div>}
      {online && !aiReady && <div className="mb-3"><Notice kind="warn" title="Photo check is not switched on yet">The server has no <code>GEMINI_API_KEY</code>. The symptom check below still works.</Notice></div>}
      {message && <div className="mb-3"><Notice kind={message.kind} title={message.title}>{message.text}{message.offerSymptoms && <> <button className="font-bold underline" onClick={() => { setTab('symptoms'); setMessage(null) }}>Use the symptom check instead</button></>}</Notice></div>}

      <div className="grid gap-4 lg:grid-cols-5">
        <div className="space-y-4 lg:col-span-3">
          <Card title="1. Which crop?">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" role="radiogroup" aria-label="Crop">
              {CROPS.map((c) => (
                <button key={c.id} role="radio" aria-checked={cropId === c.id} onClick={() => setCropId(cropId === c.id ? '' : c.id)}
                  className={`flex min-h-14 items-center gap-2 rounded-xl border px-3 py-2 text-left text-sm font-semibold transition-colors ${cropId === c.id ? 'border-forest-700 bg-forest-700 text-white' : 'border-forest-200 bg-surface text-ink hover:bg-forest-50'}`}>
                  <span className="text-xl" aria-hidden="true">{c.icon}</span>{c.label}
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-faint">Not sure? Leave it empty: the photo check can often recognise the crop.</p>
          </Card>

          <Card title="2. Check it" right={<Segmented label="Check type" value={tab} onChange={setTab} options={[{ value: 'photo', label: 'Photo (AI)' }, { value: 'symptoms', label: 'Symptoms (offline)' }]} />}>
            {tab === 'photo' ? (
              <div className="space-y-3">
                <input ref={camRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = '' }} />
                <input ref={galRef} type="file" accept="image/*" className="hidden" onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = '' }} />
                <div className="grid gap-2 sm:grid-cols-2">
                  <button className="btn-primary min-h-12 justify-center" onClick={() => camRef.current?.click()}><Camera size={18} />Take a photo</button>
                  <button className="btn-ghost min-h-12 justify-center" onClick={() => galRef.current?.click()}><ImageIcon size={18} />Choose from gallery</button>
                </div>
                {photoBusy && <p className="flex items-center gap-2 text-sm text-faint" role="status"><Loader2 size={16} className="animate-spin" />Shrinking photo for slow networks…</p>}
                {photoError && <Notice kind="warn" title="Photo problem">{photoError}</Notice>}
                {photo && (
                  <div className="flex gap-3 rounded-xl border border-forest-100 p-2">
                    <img src={photo.dataUrl} alt="Your crop photo, ready to send" className="h-24 w-24 shrink-0 rounded-lg object-cover" />
                    <div className="min-w-0 text-sm">
                      <p className="font-semibold text-ink">Ready to send</p>
                      <p className="text-muted">Photo shrunk from {kb(photo.bytesBefore)} to {kb(photo.bytesAfter)} so it uploads fast on a weak signal.</p>
                      {photo.warnings.map((w) => <p key={w} className="mt-1 text-xs font-semibold text-amber-800 dark:text-amber-200">{w}</p>)}
                    </div>
                  </div>
                )}
                <label className="block text-sm">
                  <span className="font-semibold text-ink">Anything else you noticed? (optional)</span>
                  <input className="field mt-1 w-full" value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={300} placeholder="For example: started after rain, spreading fast" />
                </label>
                <button className="btn-primary min-h-12 w-full justify-center" disabled={!photo || Boolean(busyId) || photoBusy} onClick={checkPhoto}>
                  {busyId ? <><Loader2 size={18} className="animate-spin" />Checking your crop…</> : online ? 'Check my crop' : 'Save photo, check when online'}
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {!cropId && <Notice title="Tip">Pick your crop above for the most accurate questions. Showing general signs for now.</Notice>}
                {groups.map((g) => (
                  <fieldset key={g.id}>
                    <legend className="mb-1.5 text-sm font-bold text-brand">{g.label}</legend>
                    <div className="space-y-1.5">
                      {g.items.map((s) => (
                        <label key={s.id} className={`flex min-h-12 cursor-pointer items-start gap-3 rounded-xl border p-2.5 text-sm ${picked.includes(s.id) ? 'border-forest-600 bg-forest-50' : 'border-forest-100 hover:bg-forest-50/60'}`}>
                          <input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-[rgb(var(--f-700))]" checked={picked.includes(s.id)} onChange={() => toggle(s.id)} />
                          <span>{s.text}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                ))}
                <button className="btn-primary min-h-12 w-full justify-center" disabled={!picked.length} onClick={checkSymptoms}><ListChecks size={18} />See likely problems</button>
              </div>
            )}
          </Card>

          <div ref={resultRef} className="scroll-mt-20">{shown && <ResultCard {...shown} />}</div>
        </div>

        <div className="space-y-4 lg:col-span-2">
          <SavedChecks cases={cases} online={online} busyId={busyId} onOpen={openSaved} onRetry={async (c) => { await runCase(c); await refresh() }} onRemove={deleteSaved} />
          <Card title="Local context (optional)">
            <DistrictSelect districts={names} value={district} onChange={setDistrict} allLabel="Choose your district" />
            <p className="mt-2 text-xs text-muted">If you choose a district, the AI also sees the month and the satellite greenness, water and heat signals for it. These are only weak hints and never override what the photo shows.</p>
          </Card>
          <Card title="How to take a good photo">
            <ul className="list-disc space-y-1 pl-5 text-sm text-muted">
              <li>Use daylight. Avoid harsh midday glare.</li>
              <li>Get close to ONE affected leaf, stem or fruit.</li>
              <li>Hold steady and tap the screen to focus.</li>
              <li>Include one healthy leaf next to it for comparison.</li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  )
}
