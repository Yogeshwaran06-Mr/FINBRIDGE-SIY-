import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowDownLeft,
  ArrowUpRight,
  TrendingUp,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import AlertCard from '../components/AlertCard';
import CashFlowChart from '../components/CashFlowChart';
import HealthScore from '../components/HealthScore';
import LoadingSpinner from '../components/LoadingSpinner';
import StatCard from '../components/StatCard';
import TransactionTable from '../components/TransactionTable';
import useAnalyticsData from '../hooks/useAnalyticsData';
import DashboardLayout from '../layouts/DashboardLayout';
import { formatCompactINR, formatINR } from '../utils/formatters';

export default function Dashboard() {
  const navigate = useNavigate();
  const { data, loading, isLive, apiError, sourceLabel } = useAnalyticsData();

  const {
    summary,
    weeklyCashFlow,
    monthlyCashFlow,
    health,
    transactions,
    alerts,
    forecastDaily,
  } = data;

  const recentTransactions = (transactions || []).slice(0, 5);
  const netAccent = summary.netCashFlow >= 0 ? 'cyan' : 'rose';
  const fhiAccent =
    health.score >= 80 ? 'emerald' : health.score >= 60 ? 'blue' : 'amber';
  const badgeText = isLive ? 'Live API' : 'Sample CSV';

  return (
    <DashboardLayout
      title="Financial Dashboard"
      subtitle="Cash flow, Financial Health Index, risk alerts & 30-day forecast"
    >
      {apiError ? (
        <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900">
          {apiError}
        </div>
      ) : null}

      {loading ? (
        <LoadingSpinner label="Computing Financial Intelligence metrics..." />
      ) : (
        <>
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total Income"
              value={formatINR(summary.totalIncome)}
              subtitle={summary.incomeDelta}
              icon={ArrowDownLeft}
              accent="blue"
              badgeText={badgeText}
            />
            <StatCard
              title="Total Expenses"
              value={formatINR(summary.totalExpenses)}
              subtitle={summary.expenseDelta}
              icon={ArrowUpRight}
              accent="rose"
              badgeText={badgeText}
            />
            <StatCard
              title="Net Cash Flow"
              value={`${summary.netCashFlow >= 0 ? '+' : ''}${formatINR(
                summary.netCashFlow
              )}`}
              subtitle={summary.netDelta}
              icon={TrendingUp}
              accent={netAccent}
              badgeText={badgeText}
            />
            <StatCard
              title="Financial Health Index"
              value={`${health.score}/100`}
              subtitle={`${health.riskLevel} • Prototype Score`}
              icon={Activity}
              accent={fhiAccent}
              badgeText={health.riskLevel}
            />
          </section>

          <section className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-12">
            <div className="xl:col-span-7">
              <CashFlowChart
                weeklyData={weeklyCashFlow}
                monthlyData={monthlyCashFlow}
              />
            </div>
            <div className="xl:col-span-5">
              <HealthScore healthProfile={health} />
            </div>
          </section>

          <section className="mt-6 rounded-xl border border-slate-200/80 bg-white p-5 shadow-card">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  30-Day Cash Flow Forecast ({isLive ? 'Live Baseline' : 'Sample Projection'})
                </h3>
                <p className="text-xs text-slate-500">
                  Projected cash balance from {formatINR(summary.availableBalance)} opening
                  reserve (statistical baseline, not an official prediction)
                </p>
              </div>
              <Link
                to="/forecast"
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-electric-600 hover:bg-slate-100"
              >
                Full 30-Day Forecast →
              </Link>
            </div>

            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={forecastDaily}
                  margin={{ top: 6, right: 12, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="dashForecastGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#2563EB" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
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
                  <Tooltip formatter={(val) => [formatINR(val), 'Projected Balance']} />
                  <Area
                    type="monotone"
                    dataKey="projectedBalance"
                    stroke="#2563EB"
                    strokeWidth={2.5}
                    fill="url(#dashForecastGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-12">
            <div className="rounded-xl border border-slate-200/80 bg-white shadow-card xl:col-span-7">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <div>
                  <h3 className="text-base font-semibold text-slate-900">
                    Recent Transactions
                  </h3>
                  <p className="text-xs text-slate-500">
                    Latest INR entries ({sourceLabel})
                  </p>
                </div>
                <Link
                  to="/transactions"
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-electric-600 hover:bg-slate-100"
                >
                  View All
                </Link>
              </div>
              <TransactionTable transactions={recentTransactions} compact />
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-card xl:col-span-5">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-semibold text-slate-900">
                    Financial Risk Alerts
                  </h3>
                  <p className="text-xs text-slate-500">
                    Rule-based anomaly &amp; liquidity alerts
                  </p>
                </div>
                <Link
                  to="/copilot"
                  className="text-xs font-semibold text-electric-500 hover:text-electric-600"
                >
                  Ask Copilot →
                </Link>
              </div>
              <div className="space-y-3">
                {alerts.map((alert) => (
                  <AlertCard
                    key={alert.id}
                    alert={alert}
                    actionLabel={
                      alert.tag?.includes('Liquidity') ||
                      alert.tag?.includes('CASH_CRUNCH')
                        ? 'Simulate'
                        : 'Ask Copilot'
                    }
                    onActionClick={(item) =>
                      navigate(
                        item.tag?.includes('Liquidity') ||
                          item.tag?.includes('CASH_CRUNCH')
                          ? '/simulator'
                          : '/copilot'
                      )
                    }
                  />
                ))}
              </div>
            </div>
          </section>
        </>
      )}
    </DashboardLayout>
  );
}
