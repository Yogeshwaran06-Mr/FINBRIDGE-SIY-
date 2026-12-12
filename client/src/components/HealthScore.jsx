import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';

export default function HealthScore({ healthProfile, showDetailsLink = true }) {
  const score = healthProfile?.score ?? 72;
  const status = healthProfile?.status ?? 'Moderate — Watch Cash Buffer';
  const riskLevel = healthProfile?.riskLevel ?? 'Moderate Risk';
  const tone = healthProfile?.statusTone ?? 'amber';
  const components = healthProfile?.components ?? [];

  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  const scoreColor =
    score >= 80 ? '#10B981' : score >= 60 ? '#06B6D4' : score >= 50 ? '#F59E0B' : '#F43F5E';

  const pillClasses =
    tone === 'emerald'
      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
      : tone === 'rose'
      ? 'bg-rose-50 text-rose-800 border-rose-200'
      : 'bg-amber-50 text-amber-800 border-amber-200';

  return (
    <div className="flex h-full flex-col rounded-xl border border-slate-200/80 bg-white p-5 shadow-card">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Financial Health Index
          </h3>
          <p className="text-xs text-slate-500">
            Illustrative prototype score (not an official credit score)
          </p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-cyan-50 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-800 border border-cyan-200">
          <ShieldCheck className="h-3.5 w-3.5 text-cyanbrand-500" />
          Prototype
        </span>
      </div>

      <div className="mt-5 flex flex-col items-center gap-4 sm:flex-row sm:items-center">
        <div className="relative flex h-32 w-32 shrink-0 items-center justify-center">
          <svg className="h-32 w-32 -rotate-90" viewBox="0 0 128 128">
            <circle
              cx="64"
              cy="64"
              r={radius}
              fill="none"
              stroke="#E2E8F0"
              strokeWidth="10"
            />
            <circle
              cx="64"
              cy="64"
              r={radius}
              fill="none"
              stroke={scoreColor}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-bold text-slate-900 tabular-nums">
              {score}
              <span className="text-sm font-medium text-slate-400">/100</span>
            </span>
            <span className="text-[11px] font-medium text-slate-500">FHI Score</span>
          </div>
        </div>

        <div className="w-full space-y-2.5">
          <div className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${pillClasses}`}>
            <span>{riskLevel}</span>
            <span>•</span>
            <span>{status}</span>
          </div>

          <div className="space-y-2">
            {components.map((comp) => (
              <div key={comp.key}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700">
                    {comp.name}{' '}
                    <span className="text-slate-400">({comp.weight}%)</span>
                  </span>
                  <span className="font-semibold text-slate-900 tabular-nums">
                    {comp.score}/100
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-electric-500"
                    style={{ width: `${comp.score}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {showDetailsLink ? (
        <div className="mt-4 border-t border-slate-100 pt-3 text-right">
          <Link
            to="/health"
            className="text-xs font-semibold text-electric-500 hover:text-electric-600"
          >
            Inspect full breakdown →
          </Link>
        </div>
      ) : null}
    </div>
  );
}
