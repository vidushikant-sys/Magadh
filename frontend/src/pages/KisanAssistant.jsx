import { useEffect, useRef, useState } from 'react'
import { Bot, Send, User } from 'lucide-react'
import PageHeader from '../components/PageHeader.jsx'
import Notice from '../components/Notice.jsx'
import { useHealth } from '../hooks/useHealth.js'
import { api } from '../services/api.js'

const T = {
  hello: 'Hello! Ask me about crops, irrigation, weather-based farming advice, or how to read crop-health maps.',
  ph: 'Ask anything about farming…',
  send: 'Send',
  prompts: ['When should I sow paddy in north Bihar?', 'What does a low NDVI value mean?', 'My field was flooded. What should I do now?', 'How do I decide when to irrigate wheat?'],
}

export default function KisanAssistant() {
  const t = T
  const { data: health } = useHealth()
  const [msgs, setMsgs] = useState([])
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const end = useRef(null)
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }) }, [msgs, busy])

  async function send(q) {
    const message = (q ?? text).trim()
    if (!message || busy) return
    const history = msgs.filter((m) => !m.error).map((m) => ({ role: m.role, text: m.text }))
    setMsgs((m) => [...m, { role: 'user', text: message }]); setText(''); setBusy(true)
    try {
      const r = await api.chat({ message, history })
      setMsgs((m) => [...m, { role: 'assistant', text: r.reply }])
    } catch (e) {
      setMsgs((m) => [...m, { role: 'assistant', error: true, text: `${e.message}${e.hint ? `\n${e.hint}` : ''}` }])
    } finally { setBusy(false) }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="AI Kisan Assistant" subtitle="Farmer-friendly answers in simple English, powered by Gemini through the secure backend." />
      {health && !health.gemini_configured && (
        <div className="mb-3"><Notice kind="warn" title="Chatbot is not configured yet">
          The backend has no <code>GEMINI_API_KEY</code>, so answers are disabled. Add your key to the <code>.env</code> file and restart the backend (README → “Gemini setup”).
        </Notice></div>)}
      <div className="card flex h-[62vh] min-h-[420px] flex-col">
        <div className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
          <Bubble role="assistant" text={t.hello} />
          {msgs.map((m, i) => <Bubble key={i} {...m} />)}
          {busy && <Bubble role="assistant" text="…" />}
          <div ref={end} />
        </div>
        {!msgs.length && <div className="flex flex-wrap gap-2 px-4 pb-2">{t.prompts.map((p) => <button key={p} className="btn-ghost !py-1 text-xs" onClick={() => send(p)}>{p}</button>)}</div>}
        <form className="flex gap-2 border-t border-forest-100 p-3" onSubmit={(e) => { e.preventDefault(); send() }}>
          <input className="field flex-1" value={text} onChange={(e) => setText(e.target.value)} placeholder={t.ph} maxLength={2000} aria-label="Your question" />
          <button className="btn-primary" disabled={busy || !text.trim()}><Send size={16} />{t.send}</button>
        </form>
      </div>
      <p className="mt-2 text-xs text-faint">AI answers can be wrong. For chemical doses, disease or pest diagnosis, and official flood alerts, contact your KVK, block agriculture office or Kisan Call Centre (1800-180-1551).</p>
    </div>
  )
}

function Bubble({ role, text, error }) {
  const bot = role === 'assistant'
  return (
    <div className={`flex gap-2 ${bot ? '' : 'flex-row-reverse'}`}>
      <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${bot ? 'bg-forest-100 text-brand' : 'bg-saffron-100 text-saffron-600'}`}>{bot ? <Bot size={18} /> : <User size={18} />}</span>
      <div className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm ${error ? 'border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/50 text-red-900 dark:text-red-200' : bot ? 'bg-forest-50 text-ink' : 'bg-forest-700 text-white'}`}>{text}</div>
    </div>
  )
}
