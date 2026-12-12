import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Area,
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertTriangle, CalendarRange, TrendingUp, Wallet } from 'lucide-react';
import AlertCard from '../components/AlertCard';
import LoadingSpinner from '../components/LoadingSpinner';
import StatCard from '../components/StatCard';
import { useAuth } from '../context/AuthContext';
import useAnalyticsData from '../hooks/useAnalyticsData';
import DashboardLayout from '../layouts/DashboardLayout';
import { formatCompactINR, formatINR } from '../utils/formatters';

function ForecastTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-elevated text-xs">
      <p className="mb-1.5 font-semibold text-slate-900">{label}</p>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center justify-between gap-4 py-0.5">
          <span className="text-slate-600">{entry.name}</span>
          <span className="font-semibold text-slate-900 tabular-nums">
            {formatINR(entry.value)}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function Forecast() {
  const [viewMode, setViewMode] = useState('daily');
  const navigate = useNavigate();
  const { business } = useAuth();
  const { data, loading, isLive, sourceLabel } = useAnalyticsData();

  const { summary, forecastDaily, forecastWeekly, alerts, forecastMeta } = data;
  const currentBalance =
    forecastMeta?.baselineBalance ?? summary.availableBalance ?? 0;
  const predictedEndBalance =
    forecastMeta?.projectedEndBalance ??
    forecastDaily[forecastDaily.length - 1]?.projectedBalance ??
    currentBalance;

  const minProjectedPoint =
    forecastDaily.length > 0
      ? forecastDaily.reduce(
          (min, p) => (p.projectedBalance < min.projectedBalance ? p : min),
          forecastDaily[0]
        )
      : { projectedBalance: currentBalance, dateLabel: '—', day: 'Day 1' };

  const shortageAlerts = [
    {
      id: 'fc-alert-1',
      severity: minProjectedPoint.projectedBalance < 0 ? 'danger' : 'warning',
      title: `Lowest Projected Point on ${minProjectedPoint.dateLabel} (${minProjectedPoint.day})`,
      message: `Projected balance reaches ${formatINR(
        minProjectedPoint.projectedBalance
      )}. Statistical baseline projection only — not a guaranteed prediction.`,
      action: 'Test alternative inflow/expense assumptions in Scenario Simulator.',
      tag: isLive ? 'Forecast Alert' : 'Sample Forecast Alert',
    },
    ...(alerts.slice(0, 1) || []),
  ];

  return (
    <DashboardLayout
      title="30-Day Cash Flow Forecast"
      subtitle={`Statistical baseline projection for ${business?.businessName || 'MSME'} (${sourceLabel})`}
    >
      <div className="mb-5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600 shadow-card">
        <span className="font-semibold text-slate-900">
          {isLive ? 'Live Statistical Baseline Notice:' : 'Prototype Forecast Notice:'}
        </span>{' '}
        {forecastMeta?.disclaimer ||
          `Projections use EMA + day-of-week baseline rules (${sourceLabel}) and clearly distinguish forecasts from historical ledger values.`}
      </div>

      {loading ? (
        <LoadingSpinner label="Generating 30-day cash flow projection..." />
      ) : (
        <>
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard
              title="Current / Opening Balance"
              value={formatINR(currentBalance)}
              subtitle={isLive ? 'Live reserve baseline' : 'Sample opening cash reserve'}
              icon={Wallet}
              accent="blue"
            />
            <StatCard
              title="Predicted Day-30 Balance"
              value={formatINR(predictedEndBalance)}
              subtitle="EMA + day-of-week baseline"
              icon={TrendingUp}
              accent={predictedEndBalance < 0 ? 'rose' : 'cyan'}
            />
            <StatCard
              title="Lowest Projected Point"
              value={formatINR(minProjectedPoint.projectedBalance)}
              subtitle={`Expected on ${minProjectedPoint.dateLabel} (${minProjectedPoint.day})`}
              icon={AlertTriangle}
              accent={minProjectedPoint.projectedBalance < 20000 ? 'amber' : 'emerald'}
            />
          </section>

          <section className="mt-6 rounded-xl border border-slate-200 bg-white p-5 shadow-card">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <CalendarRange className="h-5 w-5 text-electric-500" />
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    {viewMode === 'daily'
                      ? '30-Day Daily Projected Balance & 80% Confidence Bounds'
                      : 'Weekly Projected Inflows vs. Outflows'}
                  </h2>
                  <p className="text-xs text-slate-500">
                    INR forecast ({sourceLabel}) • Switch between Daily &amp; Weekly views
                  </p>
                </div>
              </div>

              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                <button
                  type="button"
                  onClick={() => setViewMode('daily')}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    viewMode === 'daily'
                      ? 'bg-electric-500 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Daily (30D)
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('weekly')}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    viewMode === 'weekly'
                      ? 'bg-electric-500 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Weekly
                </button>
              </div>
            </div>

            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                {viewMode === 'daily' ? (
                  <ComposedChart
                    data={forecastDaily}
                    margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis
                      dataKey="dateLabel"
                      tick={{ fill: '#64748B', fontSize: 11 }}
                      interval={4}
                      axisLine={{ stroke: '#E2E8F0' }}
                      tickLine={false}
                    />
                    <YAxis
                      tickFormatter={formatCompactINR}
                      tick={{ fill: '#64748B', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      width={64}
                    />
                    <Tooltip content={<ForecastTooltip />} />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Area
                      type="monotone"
                      dataKey="projectedBalance"
                      name="Balance Fill"
                      stroke="none"
                      fill="#2563EB"
                      fillOpacity={0.08}
                      legendType="none"
                    />
                    <Line
                      type="monotone"
                      dataKey="upperBound"
                      name="Upper Estimate"
                      stroke="#06B6D4"
                      strokeWidth={1.5}
                      strokeDasharray="4 4"
                      dot={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="lowerBound"
                      name="Lower Estimate"
                      stroke="#94A3B8"
                      strokeWidth={1.5}
                      strokeDasharray="4 4"
                      dot={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="projectedBalance"
                      name="Projected Cash Balance"
                      stroke="#2563EB"
                      strokeWidth={2.5}
                      dot={false}
                      activeDot={{ r: 5, fill: '#06B6D4' }}
                    />
                  </ComposedChart>
                ) : (
                  <ComposedChart
                    data={forecastWeekly}
                    margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis
                      dataKey="week"
                      tick={{ fill: '#64748B', fontSize: 11 }}
                      axisLine={{ stroke: '#E2E8F0' }}
                      tickLine={false}
                    />
                    <YAxis
                      tickFormatter={formatCompactINR}
                      tick={{ fill: '#64748B', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      width={64}
                    />
                    <Tooltip content={<ForecastTooltip />} />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar
                      dataKey="inflow"
                      name="Projected Inflow"
                      fill="#2563EB"
                      radius={[5, 5, 0, 0]}
                      barSize={26}
                    />
                    <Bar
                      dataKey="outflow"
                      name="Projected Outflow"
                      fill="#94A3B8"
                      radius={[5, 5, 0, 0]}
                      barSize={26}
                    />
                    <Line
                      type="monotone"
                      dataKey="projectedBalance"
                      name="End-of-Week Balance"
                      stroke="#06B6D4"
                      strokeWidth={2.5}
                      dot={{ r: 4, fill: '#06B6D4' }}
                    />
                  </ComposedChart>
                )}
              </ResponsiveContainer>
            </div>
          </section>

          <section className="mt-6">
            <h3 className="mb-3 text-sm font-semibold text-slate-900">
              Potential Cash Shortage &amp; Obligation Alerts
            </h3>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {shortageAlerts.map((alert) => (
                <AlertCard
                  key={alert.id}
                  alert={alert}
                  actionLabel="Open Simulator"
                  onActionClick={() => navigate('/simulator')}
                />
              ))}
            </div>
          </section>
        </>
      )}
    </DashboardLayout>
  );
}
