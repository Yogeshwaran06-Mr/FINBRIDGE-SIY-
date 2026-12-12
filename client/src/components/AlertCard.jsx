import { AlertTriangle, BellRing, Info, ShieldAlert } from 'lucide-react';

const SEVERITY_MAP = {
  danger: {
    icon: ShieldAlert,
    wrapper: 'border-rose-200 bg-rose-50/50',
    badge: 'bg-rose-100 text-rose-700',
    iconColor: 'text-rose-600',
  },
  warning: {
    icon: AlertTriangle,
    wrapper: 'border-amber-200 bg-amber-50/50',
    badge: 'bg-amber-100 text-amber-800',
    iconColor: 'text-amber-600',
  },
  info: {
    icon: Info,
    wrapper: 'border-cyan-200 bg-cyan-50/40',
    badge: 'bg-cyan-100 text-cyan-800',
    iconColor: 'text-cyanbrand-500',
  },
};

export default function AlertCard({ alert, onActionClick, actionLabel = 'Review' }) {
  const style = SEVERITY_MAP[alert.severity] || {
    icon: BellRing,
    wrapper: 'border-slate-200 bg-white',
    badge: 'bg-slate-100 text-slate-700',
    iconColor: 'text-electric-500',
  };
  const Icon = style.icon;

  return (
    <div
      className={`rounded-xl border p-4 transition-colors ${style.wrapper}`}
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5 shrink-0">
          <Icon className={`h-5 w-5 ${style.iconColor}`} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-sm font-semibold text-slate-900">{alert.title}</h4>
            {alert.tag ? (
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${style.badge}`}
              >
                {alert.tag}
              </span>
            ) : null}
          </div>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            {alert.message}
          </p>
          {alert.action ? (
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-2">
              <span className="text-[11px] font-medium text-slate-700">
                Suggested: {alert.action}
              </span>
              {onActionClick ? (
                <button
                  type="button"
                  onClick={() => onActionClick(alert)}
                  className="text-xs font-semibold text-electric-500 hover:text-electric-600"
                >
                  {actionLabel} →
                </button>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
