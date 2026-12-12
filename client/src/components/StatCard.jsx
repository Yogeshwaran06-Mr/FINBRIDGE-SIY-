export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  accent = 'blue',
  badgeText,
}) {
  const accentStyles = {
    blue: 'bg-blue-50 text-electric-500 border-blue-100',
    cyan: 'bg-cyan-50 text-cyanbrand-500 border-cyan-100',
    emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    amber: 'bg-amber-50 text-amber-600 border-amber-100',
    rose: 'bg-rose-50 text-rose-600 border-rose-100',
  };

  return (
    <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-card transition-shadow hover:shadow-elevated">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
            {title}
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
            {value}
          </p>
        </div>
        {Icon ? (
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${
              accentStyles[accent] || accentStyles.blue
            }`}
          >
            <Icon className="h-5 w-5" />
          </div>
        ) : null}
      </div>
      <div className="mt-3 flex items-center justify-between gap-2">
        <span className="text-xs text-slate-500">{subtitle}</span>
        {badgeText ? (
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
            {badgeText}
          </span>
        ) : null}
      </div>
    </div>
  );
}
