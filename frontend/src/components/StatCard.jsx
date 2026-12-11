export default function StatCard({ title, value, subtitle, icon: Icon, accent = 'emerald', onClick }) {
  const accents = {
    emerald: {
      iconWrap: 'bg-emerald-50 text-emerald-600 ring-emerald-100',
      badge: 'text-emerald-700 bg-emerald-50',
    },
    slate: {
      iconWrap: 'bg-slate-100 text-slate-700 ring-slate-200',
      badge: 'text-slate-700 bg-slate-100',
    },
    amber: {
      iconWrap: 'bg-amber-50 text-amber-600 ring-amber-100',
      badge: 'text-amber-700 bg-amber-50',
    },
    rose: {
      iconWrap: 'bg-rose-50 text-rose-600 ring-rose-100',
      badge: 'text-rose-700 bg-rose-50',
    },
  };

  const style = accents[accent] || accents.emerald;

  return (
    <div
      onClick={onClick}
      className={`group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover ${
        onClick ? 'cursor-pointer' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{value}</p>
          {subtitle && <p className="mt-1.5 text-xs font-medium text-slate-500">{subtitle}</p>}
        </div>
        {Icon && (
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 transition-transform duration-200 group-hover:scale-105 ${style.iconWrap}`}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  );
}
