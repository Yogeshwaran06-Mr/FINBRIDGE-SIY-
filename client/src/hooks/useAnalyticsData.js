import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { analyticsAPI, transactionsAPI } from '../services/api';

function mapSeverity(sev = 'MEDIUM') {
  const s = String(sev).toUpperCase();
  if (s === 'HIGH' || s === 'CRITICAL') return 'danger';
  if (s === 'MEDIUM') return 'warning';
  return 'info';
}

function normalizeLiveAnalytics(
  { summaryRes, healthRes, forecastRes, alertsRes, txRes },
  fallbackProfile
) {
  const s = summaryRes?.data?.data || {};
  const h = healthRes?.data?.data || {};
  const f = forecastRes?.data?.data || {};
  const a = alertsRes?.data?.data || {};
  const txs = txRes?.data?.data?.transactions || [];

  const componentsList = h.components
    ? Object.entries(h.components).map(([key, val]) => ({
        key,
        name: val.name || key,
        weight: val.weightPercent ?? Math.round((val.weight || 0) * 100),
        score: val.score ?? 0,
        summary: val.explanation || '',
        explanation: val.explanation || '',
      }))
    : fallbackProfile.health.components;

  const normalizedAlerts = Array.isArray(a.alerts)
    ? a.alerts.map((item, idx) => ({
        id: item.transactionId || `live-alert-${idx}`,
        severity: mapSeverity(item.severity),
        title: item.title || item.anomalyType || 'Financial Alert',
        message: item.explanation || item.message || '',
        action: item.recommendedAction || '',
        tag: item.anomalyType || 'Alert',
      }))
    : [];

  return {
    summary: {
      totalIncome: s.totalIncome ?? 0,
      totalExpenses: s.totalExpense ?? 0,
      totalRepayments: s.totalRepayment ?? 0,
      netCashFlow: s.netCashFlow ?? 0,
      availableBalance: s.closingBalance ?? s.openingBalance ?? 0,
      outstandingCredit: s.totalRepayment ?? 0,
      incomeDelta: `${s.transactionCount ?? 0} live ledger entries`,
      expenseDelta: `Burn rate: ₹${Math.round(s.dailyBurnRate ?? 0).toLocaleString('en-IN')}/day`,
      netDelta: `Runway: ${s.runwayDays ?? 0} days`,
    },
    weeklyCashFlow:
      Array.isArray(s.weeklySeries) && s.weeklySeries.length
        ? s.weeklySeries
        : fallbackProfile.weeklyCashFlow,
    monthlyCashFlow: fallbackProfile.monthlyCashFlow,
    health: {
      score: h.fhiScore ?? 0,
      riskLevel: h.riskLevel || h.riskBand || 'Moderate Risk',
      status: h.insufficientData
        ? 'Insufficient History (< 5 entries)'
        : `${h.riskBand || 'MODERATE'} — Live FHI Score`,
      statusTone:
        (h.fhiScore ?? 0) >= 80
          ? 'emerald'
          : (h.fhiScore ?? 0) >= 60
          ? 'amber'
          : 'rose',
      components: componentsList,
      positiveIndicators: h.positiveIndicators || [],
      improvementAreas: h.improvementAreas || [],
      recommendations: h.recommendations || [],
    },
    transactions: txs,
    alerts: normalizedAlerts,
    recommendations: a.recommendations || h.recommendations || [],
    forecastDaily: Array.isArray(f.dailyProjections) ? f.dailyProjections : [],
    forecastWeekly: Array.isArray(f.weeklyProjections) ? f.weeklyProjections : [],
    forecastMeta: {
      baselineBalance: f.baselineBalance ?? 0,
      projectedEndBalance: f.projectedEndBalance ?? 0,
      projectedMinBalance: f.projectedMinBalance ?? 0,
      minBalanceDate: f.minBalanceDate || null,
      deficitRiskFlag: Boolean(f.deficitRiskFlag),
      assumptions: f.assumptions || null,
      disclaimer: f.disclaimer || '',
    },
  };
}

export default function useAnalyticsData() {
  const { isDemoMode, business, activeSampleProfile } = useAuth();
  const [liveData, setLiveData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dataSource, setDataSource] = useState('demo');
  const [apiError, setApiError] = useState('');

  useEffect(() => {
    let cancelled = false;

    if (isDemoMode || !business?.id) {
      setLiveData(null);
      setDataSource('demo');
      setApiError('');
      setLoading(false);
      return () => {
        cancelled = true;
      };
    }

    async function loadLiveAnalytics() {
      setLoading(true);
      setApiError('');
      try {
        const [summaryRes, healthRes, forecastRes, alertsRes, txRes] =
          await Promise.all([
            analyticsAPI.summary(business.id),
            analyticsAPI.health(business.id),
            analyticsAPI.forecast(business.id),
            analyticsAPI.alerts(business.id),
            transactionsAPI.list({ businessId: business.id, limit: 10 }),
          ]);

        if (cancelled) return;
        setLiveData(
          normalizeLiveAnalytics(
            { summaryRes, healthRes, forecastRes, alertsRes, txRes },
            activeSampleProfile
          )
        );
        setDataSource('live');
      } catch (err) {
        if (cancelled) return;
        setLiveData(null);
        setDataSource('demo-fallback');
        setApiError(
          err?.response?.data?.error?.message ||
            'Live analytics API unavailable — displaying clearly labelled sample CSV fallback.'
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadLiveAnalytics();
    return () => {
      cancelled = true;
    };
  }, [isDemoMode, business?.id, activeSampleProfile]);

  const activeData =
    dataSource === 'live' && liveData
      ? liveData
      : {
          ...activeSampleProfile,
          recommendations: activeSampleProfile.health?.improvementAreas?.map(
            (text, idx) => ({
              id: `demo-rec-${idx}`,
              problemIdentified: 'Sample Ledger Observation',
              supportingMetrics: activeSampleProfile.sourceFile,
              suggestedAction: text,
              expectedBenefit: 'Improves sample FHI & liquidity stability',
              priorityLevel: idx === 0 ? 'HIGH' : 'MEDIUM',
            })
          ),
        };

  return {
    data: activeData,
    loading,
    dataSource,
    isLive: dataSource === 'live',
    apiError,
    sourceLabel:
      dataSource === 'live'
        ? 'Live Backend API'
        : activeSampleProfile.sourceFile,
  };
}
