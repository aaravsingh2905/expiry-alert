import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';

export default function AlertBanner({ type = 'error', title, message, action }) {
  const styles = {
    error: {
      wrap: 'border-rose-200 bg-rose-50 text-rose-800',
      icon: XCircle,
      iconColor: 'text-rose-600',
    },
    warning: {
      wrap: 'border-amber-200 bg-amber-50 text-amber-800',
      icon: AlertTriangle,
      iconColor: 'text-amber-600',
    },
    success: {
      wrap: 'border-emerald-200 bg-emerald-50 text-emerald-800',
      icon: CheckCircle2,
      iconColor: 'text-emerald-600',
    },
    info: {
      wrap: 'border-slate-200 bg-slate-50 text-slate-700',
      icon: Info,
      iconColor: 'text-slate-600',
    },
  };

  const cfg = styles[type] || styles.info;
  const Icon = cfg.icon;

  return (
    <div className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${cfg.wrap}`}>
      <div className="flex items-start gap-2.5">
        <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${cfg.iconColor}`} />
        <div>
          {title && <p className="font-semibold">{title}</p>}
          {message && <p className="text-xs sm:text-sm opacity-90">{message}</p>}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
