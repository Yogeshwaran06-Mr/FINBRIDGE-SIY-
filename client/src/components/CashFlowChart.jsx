import { useState } from 'react';
import {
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
import { formatCompactINR, formatINR } from '../utils/formatters';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-elevated">
      <p className="mb-1.5 text-xs font-semibold text-slate-800">{label}</p>
      <div className="space-y-1 text-xs">
        {payload.map((entry) => (
          <div key={entry.dataKey} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-slate-600">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              {entry.name}
            </span>
            <span className="font-semibold text-slate-900 tabular-nums">
              {formatINR(entry.value)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function CashFlowChart({ weeklyData = [], monthlyData = [] }) {
  const [granularity, setGranularity] = useState('weekly');
  const chartData = granularity === 'weekly' ? weeklyData : monthlyData;

  return (
    <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-card">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Cash Flow Overview
          </h3>
          <p className="text-xs text-slate-500">
            Income, expenses &amp; net cash flow (Illustrative INR Demo Data)
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
          <button
            type="button"
            onClick={() => setGranularity('weekly')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              granularity === 'weekly'
                ? 'bg-electric-500 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Weekly
          </button>
          <button
            type="button"
            onClick={() => setGranularity('monthly')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              granularity === 'monthly'
                ? 'bg-electric-500 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Monthly
          </button>
        </div>
      </div>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={chartData}
            margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fill: '#64748B', fontSize: 12 }}
              axisLine={{ stroke: '#E2E8F0' }}
              tickLine={false}
            />
            <YAxis
              tickFormatter={formatCompactINR}
              tick={{ fill: '#64748B', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              width={64}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }}
              iconType="circle"
            />
            <Bar
              dataKey="income"
              name="Income"
              fill="#2563EB"
              radius={[5, 5, 0, 0]}
              barSize={22}
            />
            <Bar
              dataKey="expenses"
              name="Expenses"
              fill="#94A3B8"
              radius={[5, 5, 0, 0]}
              barSize={22}
            />
            <Line
              type="monotone"
              dataKey="netCashFlow"
              name="Net Cash Flow"
              stroke="#06B6D4"
              strokeWidth={2.5}
              dot={{ r: 4, fill: '#06B6D4', strokeWidth: 2, stroke: '#FFFFFF' }}
              activeDot={{ r: 6 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
