import { useEffect, useState } from 'react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Play, RotateCcw, ShieldAlert, SlidersHorizontal } from 'lucide-react';
import StatCard from '../components/StatCard';
import { useAuth } from '../context/AuthContext';
import DashboardLayout from '../layouts/DashboardLayout';
import { analyticsAPI } from '../services/api';
import { formatCompactINR, formatINR } from '../utils/formatters';

const SCENARIO_PRESETS = [
  {
    id: 'delay-7',
    label: 'Customer payments delayed by 7 days',
    params: { salesChangePct: 0, expenseChangePct: 0, paymentDelayDays: 7, newEmi: 0 },
  },
  {
    id: 'sales-drop-20',
    label: 'Daily sales decrease by 20%',
    params: { salesChangePct: -20, expenseChangePct: 0, paymentDelayDays: 0, newEmi: 0 },
  },
  {
    id: 'expense-up-15',
    label: 'Inventory expenses increase by 15%',
    params: { salesChangePct: 0, expenseChangePct: 15, paymentDelayDays: 0, newEmi: 0 },
  },
  {
    id: 'combined-stress',
    label: 'Combined Stress (7d delay + -20% sales + ₹12k EMI)',
    params: {
      salesChangePct: -20,
      expenseChangePct: 10,
      paymentDelayDays: 7,
      newEmi: 12000,
    },
  },
];

function runLocalPrototypeSimulation(params, profile) {
  const { salesChangePct, expenseChangePct, paymentDelayDays, newEmi } = params;
  const dailyEmiHit = (Number(newEmi) || 0) / 30;
  const startingBalance = profile.summary.availableBalance;

  let simBalance = startingBalance;
  const series = profile.forecastDaily.map((point, index) => {
    const delayedInflow =
      paymentDelayDays === 0
        ? point.inflow
        : index < paymentDelayDays
        ? point.inflow * 0.45
        : profile.forecastDaily[index - paymentDelayDays].inflow;

    const adjustedInflow = delayedInflow * (1 + salesChangePct / 100);
    const adjustedOutflow =
      point.outflow * (1 + expenseChangePct / 100) + dailyEmiHit;

    simBalance = Math.round(simBalance + adjustedInflow - adjustedOutflow);

    return {
      day: point.dateLabel,
      baseline: point.projectedBalance,
      simulated: simBalance,
    };
  });

  const baselineEnd = series[series.length - 1]?.baseline ?? startingBalance;
  const simulatedEnd = series[series.length - 1]?.simulated ?? startingBalance;
  const minSimulated = series.reduce(
    (min, item) => (item.simulated < min ? item.simulated : min),
    startingBalance
  );

  let riskStatus = 'Low Risk (Comfortable Buffer)';
  let riskTone = 'emerald';
  if (minSimulated < 0) {
    riskStatus = 'High Risk — Projected Cash Deficit';
    riskTone = 'rose';
  } else if (minSimulated < 25000) {
    riskStatus = 'Elevated Risk — Tight Cash Buffer';
    riskTone = 'amber';
  }

  return {
    mode: 'demo',
    series,
    baselineEnd,
    simulatedEnd,
    minSimulated,
    delta: simulatedEnd - baselineEnd,
    riskStatus,
    riskTone,
    assumptions: [
      `Local sample simulation using ${profile.sourceFile}.`,
    ],
  };
}

function mapApiSimulationToView(apiData) {
  const series = (apiData.simulatedForecast?.dailyProjections || []).map((pt) => ({
    day: pt.dateLabel || pt.day,
    baseline: pt.originalBalance,
    simulated: pt.simulatedBalance,
  }));
  const afterRisk = apiData.liquidityRiskChange?.afterRisk || {};
  const riskTone =
    afterRisk.code === 'HIGH_RISK'
      ? 'rose'
      : afterRisk.code === 'ELEVATED_RISK'
      ? 'amber'
      : 'emerald';

  return {
    mode: 'live',
    series,
    baselineEnd: apiData.originalForecast?.projectedEndBalance ?? 0,
    simulatedEnd: apiData.simulatedForecast?.projectedEndBalance ?? 0,
    minSimulated: apiData.simulatedForecast?.projectedMinBalance ?? 0,
    delta: apiData.balanceDifference ?? 0,
    riskStatus: afterRisk.label || 'Simulated Risk Evaluated',
    riskTone,
    assumptions: apiData.assumptionsExplanation || [],
  };
}

export default function ScenarioSimulator() {
  const { activeSampleProfile, isDemoMode, business } = useAuth();
  const defaultParams = {
    salesChangePct: -20,
    expenseChangePct: 0,
    paymentDelayDays: 0,
    newEmi: 0,
  };

  const [selectedPreset, setSelectedPreset] = useState('sales-drop-20');
  const [inputs, setInputs] = useState(defaultParams);
  const [simulating, setSimulating] = useState(false);
  const [appliedResult, setAppliedResult] = useState(() =>
    runLocalPrototypeSimulation(defaultParams, activeSampleProfile)
  );

  const executeSimulation = async (nextParams) => {
    if (!isDemoMode && business?.id) {
      setSimulating(true);
      try {
        const res = await analyticsAPI.simulate({
          businessId: business.id,
          incomeChangePercent: nextParams.salesChangePct,
          expenseChangePercent: nextParams.expenseChangePct,
          receivableDelayDays: nextParams.paymentDelayDays,
          additionalMonthlyEmi: nextParams.newEmi,
        });
        setAppliedResult(mapApiSimulationToView(res.data.data));
        return;
      } catch {
        // Fall back gracefully to local prototype calculation
      } finally {
        setSimulating(false);
      }
    }
    setAppliedResult(runLocalPrototypeSimulation(nextParams, activeSampleProfile));
  };

  useEffect(() => {
    executeSimulation(inputs);
  }, [activeSampleProfile, isDemoMode, business?.id]);

  const handlePresetSelect = (preset) => {
    setSelectedPreset(preset.id);
    setInputs(preset.params);
    executeSimulation(preset.params);
  };

  const handleSimulate = (e) => {
    e.preventDefault();
    executeSimulation(inputs);
  };

  const handleReset = () => {
    const clean = {
      salesChangePct: 0,
      expenseChangePct: 0,
      paymentDelayDays: 0,
      newEmi: 0,
    };
    setSelectedPreset('');
    setInputs(clean);
    executeSimulation(clean);
  };

  const riskBadgeClass =
    appliedResult.riskTone === 'rose'
      ? 'border-rose-200 bg-rose-50 text-rose-700'
      : appliedResult.riskTone === 'amber'
      ? 'border-amber-200 bg-amber-50 text-amber-800'
      : 'border-emerald-200 bg-emerald-50 text-emerald-700';

  return (
    <DashboardLayout
      title="What-If Scenario Simulator"
      subtitle={`Stress testing for ${business?.businessName || activeSampleProfile.business.businessName}`}
    >
      <div className="mb-5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600 shadow-card">
        <strong>
          {appliedResult.mode === 'live'
            ? 'Live Backend Simulation:'
            : 'Prototype Simulation Notice:'}
        </strong>{' '}
        {appliedResult.assumptions.join(' ')}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSimulate}
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-card lg:col-span-5"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-electric-500" />
              <h2 className="text-sm font-semibold text-slate-900">
                Scenario Controls
              </h2>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>

          <div className="mt-4">
            <p className="mb-2 text-xs font-semibold text-slate-700">
              Quick Presets
            </p>
            <div className="space-y-2">
              {SCENARIO_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handlePresetSelect(preset)}
                  className={`w-full rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ${
                    selectedPreset === preset.id
                      ? 'border-electric-500 bg-blue-50 text-electric-600'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 space-y-4 border-t border-slate-100 pt-4">
            <div>
              <div className="mb-1 flex justify-between text-xs">
                <span className="font-medium text-slate-700">
                  Daily Sales Change
                </span>
                <span className="font-semibold text-electric-600 tabular-nums">
                  {inputs.salesChangePct > 0 ? '+' : ''}
                  {inputs.salesChangePct}%
                </span>
              </div>
              <input
                type="range"
                min="-40"
                max="30"
                step="5"
                value={inputs.salesChangePct}
                onChange={(e) => {
                  setSelectedPreset('');
                  setInputs((p) => ({
                    ...p,
                    salesChangePct: Number(e.target.value),
                  }));
                }}
                className="w-full accent-electric-500"
              />
            </div>

            <div>
              <div className="mb-1 flex justify-between text-xs">
                <span className="font-medium text-slate-700">
                  Inventory / Expense Change
                </span>
                <span className="font-semibold text-electric-600 tabular-nums">
                  {inputs.expenseChangePct > 0 ? '+' : ''}
                  {inputs.expenseChangePct}%
                </span>
              </div>
              <input
                type="range"
                min="-20"
                max="35"
                step="5"
                value={inputs.expenseChangePct}
                onChange={(e) => {
                  setSelectedPreset('');
                  setInputs((p) => ({
                    ...p,
                    expenseChangePct: Number(e.target.value),
                  }));
                }}
                className="w-full accent-electric-500"
              />
            </div>

            <div>
              <div className="mb-1 flex justify-between text-xs">
                <span className="font-medium text-slate-700">
                  Customer Payment Delay
                </span>
                <span className="font-semibold text-electric-600 tabular-nums">
                  {inputs.paymentDelayDays} days
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="15"
                step="1"
                value={inputs.paymentDelayDays}
                onChange={(e) => {
                  setSelectedPreset('');
                  setInputs((p) => ({
                    ...p,
                    paymentDelayDays: Number(e.target.value),
                  }));
                }}
                className="w-full accent-electric-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Hypothetical New Monthly EMI (INR)
              </label>
              <input
                type="number"
                min="0"
                step="1000"
                value={inputs.newEmi}
                onChange={(e) => {
                  setSelectedPreset('');
                  setInputs((p) => ({ ...p, newEmi: Number(e.target.value) }));
                }}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-electric-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={simulating}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-electric-500 px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-electric-600 disabled:opacity-70"
          >
            <Play className="h-3.5 w-3.5" />
            {simulating ? 'Simulating...' : 'Simulate Impact'}
          </button>
        </form>

        <div className="space-y-5 lg:col-span-7">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard
              title="Before (Baseline Day-30)"
              value={formatINR(appliedResult.baselineEnd)}
              subtitle="Unchanged trajectory"
              accent="blue"
            />
            <StatCard
              title="After (Simulated Day-30)"
              value={formatINR(appliedResult.simulatedEnd)}
              subtitle={`Net impact: ${
                appliedResult.delta >= 0 ? '+' : ''
              }${formatINR(appliedResult.delta)}`}
              accent={appliedResult.delta < 0 ? 'rose' : 'cyan'}
            />
            <StatCard
              title="Lowest Simulated Balance"
              value={formatINR(appliedResult.minSimulated)}
              subtitle="30-day trough point"
              accent={appliedResult.minSimulated < 25000 ? 'amber' : 'emerald'}
            />
          </div>

          <div
            className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs ${riskBadgeClass}`}
          >
            <div className="flex items-center gap-2 font-semibold">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <span>Simulated Risk Status: {appliedResult.riskStatus}</span>
            </div>
            <span className="rounded bg-white/80 px-2 py-0.5 text-[11px] font-medium">
              {appliedResult.mode === 'live' ? 'Live Engine' : 'Prototype Calc'}
            </span>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-card">
            <h3 className="text-sm font-semibold text-slate-900">
              Before vs. After Cash Balance Comparison (30 Days)
            </h3>
            <p className="text-xs text-slate-500">
              Baseline projection vs. simulated scenario in INR
            </p>

            <div className="mt-4 h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={appliedResult.series}
                  margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="day"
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
                  <Tooltip formatter={(val) => formatINR(val)} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Line
                    type="monotone"
                    dataKey="baseline"
                    name="Before (Baseline)"
                    stroke="#2563EB"
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="simulated"
                    name="After (Simulated)"
                    stroke="#06B6D4"
                    strokeWidth={2.5}
                    strokeDasharray="5 4"
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
