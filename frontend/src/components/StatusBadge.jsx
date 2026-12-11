export default function StatusBadge({ status, daysRemaining, showDays = true }) {
  const config = {
    Fresh: {
      bg: 'bg-emerald-50 border-emerald-200 text-emerald-700',
      dot: 'bg-emerald-500',
      label: 'Fresh',
    },
    'Expiring Soon': {
      bg: 'bg-amber-50 border-amber-200 text-amber-700',
      dot: 'bg-amber-500',
      label: 'Expiring Soon',
    },
    Expired: {
      bg: 'bg-rose-50 border-rose-200 text-rose-700',
      dot: 'bg-rose-500',
      label: 'Expired',
    },
  };

  const current = config[status] || config.Fresh;

  let dayNote = '';
  if (showDays && typeof daysRemaining === 'number') {
    if (daysRemaining < 0) {
      dayNote = ` · ${Math.abs(daysRemaining)}d ago`;
    } else if (daysRemaining === 0) {
      dayNote = ' · Today';
    } else {
      dayNote = ` · ${daysRemaining}d left`;
    }
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold tracking-tight ${current.bg}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${current.dot}`} />
      <span>
        {current.label}
        {dayNote}
      </span>
    </span>
  );
}
