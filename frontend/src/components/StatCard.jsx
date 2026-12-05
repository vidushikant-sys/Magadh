const tones = {
  green: 'from-forest-50 to-surface border-line text-brand',
  saffron: 'from-saffron-50 to-surface border-saffron-100 text-saffron-600 dark:text-saffron-400',
  blue: 'from-sky-50 to-surface border-sky-200 text-sky-700 dark:from-sky-950/50 dark:border-sky-900 dark:text-sky-300',
  red: 'from-rose-50 to-surface border-rose-200 text-rose-700 dark:from-rose-950/50 dark:border-rose-900 dark:text-rose-300',
}
export default function StatCard({ icon: Icon, label, value, sub, tone = 'green', loading }) {
  return (
    <div className={`rounded-2xl border bg-gradient-to-br p-4 ${tones[tone]}`}>
      <div className="flex items-center gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-surface shadow-sm"><Icon size={22} strokeWidth={2} /></span>
        <div className="min-w-0">
          <p className="truncate font-display text-2xl font-bold leading-tight text-ink">{loading ? '…' : value}</p>
          <p className="truncate text-sm font-medium text-muted">{label}</p>
        </div>
      </div>
      {sub && <p className="mt-2 text-xs text-faint">{sub}</p>}
    </div>
  )
}
