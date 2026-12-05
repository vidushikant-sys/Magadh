import { Info, ShieldAlert } from 'lucide-react'

export default function Notice({ kind = 'info', title, children }) {
  const warn = kind === 'warn'
  const Icon = warn ? ShieldAlert : Info
  return (
    <div className={`flex gap-2 rounded-xl border p-3 text-sm ${warn ? 'border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200' : 'border-sky-200 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/50 text-sky-900 dark:text-sky-200'}`}>
      <Icon size={18} strokeWidth={2} className="mt-0.5 shrink-0" />
      <div>{title && <p className="font-semibold">{title}</p>}<div>{children}</div></div>
    </div>
  )
}
