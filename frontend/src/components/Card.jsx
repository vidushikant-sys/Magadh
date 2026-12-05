export default function Card({ title, icon: Icon, right, children, className = '', bodyClass = '' }) {
  return (
    <section className={`card p-4 ${className}`}>
      {(title || right) && (
        <header className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="card-title flex items-center gap-2">{Icon && <Icon size={18} strokeWidth={2} className="text-brand-soft" />}{title}</h2>
          {right}
        </header>
      )}
      <div className={bodyClass}>{children}</div>
    </section>
  )
}
