import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import HealthScore from '../components/HealthScore';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import useAnalyticsData from '../hooks/useAnalyticsData';
import DashboardLayout from '../layouts/DashboardLayout';

export default function FinancialHealth() {
  const { business } = useAuth();
  const { data, loading, isLive, sourceLabel } = useAnalyticsData();
  const healthProfile = data.health;
  const { components, positiveIndicators, improvementAreas } = healthProfile;

  return (
    <DashboardLayout
      title="Financial Health Index (FHI)"
      subtitle={`Explainable prototype score for ${business?.businessName || 'MSME'} (${sourceLabel})`}
    >
      <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-3 text-xs text-slate-700">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-electric-500" />
        <span>
          <strong>Prototype Metric Disclaimer:</strong> The Financial Health Index (
          {healthProfile.score}/100 — {healthProfile.riskLevel}) is an operational
          self-assessment indicator computed {isLive ? 'by the live backend engine' : `from ${sourceLabel}`}. It is{' '}
          <strong>not</strong> an official credit bureau score.
        </span>
      </div>

      {loading ? (
        <LoadingSpinner label="Calculating 5-pillar Financial Health Index..." />
      ) : (
        <>
          <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            <div className="xl:col-span-5">
              <HealthScore healthProfile={healthProfile} showDetailsLink={false} />
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-card xl:col-span-7">
              <h2 className="text-base font-semibold text-slate-900">
                Component Score Comparison
              </h2>
              <p className="text-xs text-slate-500">
                Normalized 0–100 score for each weighted FHI pillar
              </p>

              <div className="mt-4 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={components}
                    layout="vertical"
                    margin={{ top: 4, right: 20, left: 20, bottom: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                    <XAxis
                      type="number"
                      domain={[0, 100]}
                      tick={{ fill: '#64748B', fontSize: 12 }}
                    />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={150}
                      tick={{ fill: '#334155', fontSize: 12 }}
                    />
                    <Tooltip formatter={(value) => [`${value} / 100`, 'Component Score']} />
                    <Bar
                      dataKey="score"
                      fill="#2563EB"
                      radius={[0, 6, 6, 0]}
                      barSize={20}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>

          <section className="mt-6">
            <h3 className="mb-3 text-sm font-semibold text-slate-900">
              What Each Component Means for Your Business
            </h3>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {components.map((comp) => (
                <div
                  key={comp.key}
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-card"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-semibold text-slate-900">
                      {comp.name}
                    </h4>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                      Weight: {comp.weight}%
                    </span>
                  </div>
                  <p className="mt-2 text-2xl font-bold text-electric-600 tabular-nums">
                    {comp.score}
                    <span className="text-sm font-normal text-slate-400">/100</span>
                  </p>
                  <p className="mt-2 text-xs font-medium text-slate-800">
                    {comp.summary}
                  </p>
                  {comp.explanation && comp.explanation !== comp.summary ? (
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                      {comp.explanation}
                    </p>
                  ) : null}
                </div>
              ))}
            </div>
          </section>

          <section className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-xl border border-emerald-200 bg-white p-5 shadow-card">
              <div className="flex items-center gap-2 text-emerald-700">
                <CheckCircle2 className="h-5 w-5" />
                <h3 className="text-sm font-semibold">Positive Financial Indicators</h3>
              </div>
              <ul className="mt-3 space-y-2.5">
                {positiveIndicators.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 rounded-lg bg-emerald-50/60 px-3 py-2 text-xs text-slate-700"
                  >
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-amber-200 bg-white p-5 shadow-card">
              <div className="flex items-center gap-2 text-amber-700">
                <AlertTriangle className="h-5 w-5" />
                <h3 className="text-sm font-semibold">Areas Requiring Improvement</h3>
              </div>
              <ul className="mt-3 space-y-2.5">
                {improvementAreas.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 rounded-lg bg-amber-50/70 px-3 py-2 text-xs text-slate-700"
                  >
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </>
      )}
    </DashboardLayout>
  );
}
