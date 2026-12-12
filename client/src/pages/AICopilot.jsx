import { useState } from 'react';
import { Bot, RotateCcw, Send, Sparkles, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  COPILOT_SUGGESTED_QUESTIONS,
  generateMockCopilotReply,
} from '../data/mockData';
import useAnalyticsData from '../hooks/useAnalyticsData';
import DashboardLayout from '../layouts/DashboardLayout';

function buildLiveGroundedReply(question, data, businessName) {
  const q = question.toLowerCase();
  const { summary, health, recommendations = [], alerts = [] } = data;
  const inc = (summary.totalIncome || 0).toLocaleString('en-IN');
  const exp = (summary.totalExpenses || 0).toLocaleString('en-IN');
  const net = (summary.netCashFlow || 0).toLocaleString('en-IN');

  if (q.includes('performing') || q.includes('how is my business')) {
    return `${businessName} recorded ₹${inc} in income, ₹${exp} in operating expenses, and ₹${net} in net cash flow. Your Financial Health Index is ${health.score}/100 (${health.riskLevel}). Top recommendation: ${
      recommendations[0]?.suggestedAction || 'Maintain steady working-capital reserves.'
    }`;
  }

  if (q.includes('decreasing') || q.includes('dip') || q.includes('cash flow')) {
    return `${
      alerts[0]?.message || 'Review upcoming outflows and receivable timing.'
    } Suggested action: ${
      alerts[0]?.action || recommendations[0]?.suggestedAction || 'Run a stress test in Scenario Simulator.'
    }`;
  }

  if (q.includes('reduce expenses') || q.includes('expenses') || q.includes('cost')) {
    const expRec = recommendations.find((r) =>
      String(r.category || '').includes('EXPENSE')
    );
    return expRec
      ? `${expRec.problemIdentified} (${expRec.supportingMetrics}). Action: ${expRec.suggestedAction} Benefit: ${expRec.expectedBenefit}`
      : `Expenses total ₹${exp}. ${recommendations[0]?.suggestedAction || 'Audit top expense categories weekly.'}`;
  }

  if (q.includes('delayed') || q.includes('customer') || q.includes('collection')) {
    const colRec = recommendations.find((r) =>
      String(r.category || '').includes('COLLECTION')
    );
    return colRec
      ? `${colRec.problemIdentified} (${colRec.supportingMetrics}). Action: ${colRec.suggestedAction}`
      : 'Send UPI payment links 48 hours prior to due dates and require 50% advance on overdue B2B invoices.';
  }

  return `Rule-Based Insight (${businessName}): FHI ${health.score}/100 (${health.riskLevel}), Net Cash Flow ₹${net}, ${alerts.length} active alerts, and ${recommendations.length} recommendations. Top action: ${
    recommendations[0]?.suggestedAction || 'Review Dashboard & Forecast tabs.'
  }`;
}

export default function AICopilot() {
  const { business, activeSampleProfile } = useAuth();
  const { data, isLive, sourceLabel } = useAnalyticsData();

  const makeInitialMessages = () => [
    {
      id: 'msg-welcome',
      sender: 'assistant',
      text: `Namaste! I am your FinBridge SIY Financial Copilot (${
        isLive ? 'Grounded in Live Backend Analytics' : 'Sample CSV Demo Mode'
      }). Currently viewing ${business?.businessName || activeSampleProfile.business.businessName} (${sourceLabel}) with FHI ${data.health.score}/100.`,
      timestamp: 'Just now',
    },
  ];

  const [messages, setMessages] = useState(makeInitialMessages);
  const [input, setInput] = useState('');
  const [isReplying, setIsReplying] = useState(false);

  const sendMessage = (text) => {
    const trimmed = text.trim();
    if (!trimmed || isReplying) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: trimmed,
      timestamp: new Date().toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsReplying(true);

    setTimeout(() => {
      const reply = isLive
        ? buildLiveGroundedReply(
            trimmed,
            data,
            business?.businessName || 'Your Business'
          )
        : generateMockCopilotReply(trimmed, activeSampleProfile);

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          sender: 'assistant',
          text: reply,
          timestamp: new Date().toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
          }),
        },
      ]);
      setIsReplying(false);
    }, 250);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <DashboardLayout
      title="AI Financial Copilot"
      subtitle="Rule-grounded MSME financial guidance & recommendation assistant"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-cyan-200 bg-cyan-50/70 px-4 py-2.5 text-xs text-cyan-950">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-cyanbrand-500" />
          <span>
            <strong>
              {isLive ? 'Live Rule-Engine Grounding:' : 'Mock Response Engine:'}
            </strong>{' '}
            Replies are generated deterministically from{' '}
            {isLive ? 'live backend analytics' : `sample CSV metrics (${sourceLabel})`} without external AI API keys.
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMessages(makeInitialMessages())}
          className="inline-flex items-center gap-1 rounded-md border border-cyan-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
        >
          <RotateCcw className="h-3 w-3" />
          Reset Chat
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <aside className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-card lg:col-span-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Suggested Questions
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Tap any question below to ask your financial copilot.
            </p>

            <div className="mt-3 space-y-2">
              {COPILOT_SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendMessage(q)}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left text-xs font-medium text-slate-700 transition-colors hover:border-electric-500 hover:bg-blue-50/60 hover:text-electric-600"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {data.recommendations?.length ? (
            <div className="border-t border-slate-100 pt-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Top Engine Recommendations
              </h3>
              <div className="mt-2.5 space-y-2">
                {data.recommendations.slice(0, 3).map((rec) => (
                  <div
                    key={rec.id}
                    className="rounded-lg border border-slate-100 bg-slate-50 p-3 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-800">
                        {rec.problemIdentified}
                      </span>
                      <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-bold text-electric-600">
                        {rec.priorityLevel}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-600">
                      {rec.suggestedAction}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </aside>

        <section className="flex h-[560px] flex-col rounded-xl border border-slate-200 bg-white shadow-card lg:col-span-8">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy-900 text-cyanbrand-400">
                <Bot className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  FinBridge Copilot
                </p>
                <p className="text-[11px] text-slate-500">
                  {isLive ? 'Live Rule Grounding' : 'Prototype Mock Mode'} •{' '}
                  {business?.businessName || activeSampleProfile.business.businessName}
                </p>
              </div>
            </div>
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 border border-emerald-200">
              {isLive ? 'Live Grounded' : 'Demo Ready'}
            </span>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto p-5">
            {messages.map((msg) => {
              const isUser = msg.sender === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex items-start gap-3 ${
                    isUser ? 'flex-row-reverse' : ''
                  }`}
                >
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                      isUser
                        ? 'bg-electric-500 text-white'
                        : 'bg-navy-900 text-cyanbrand-400'
                    }`}
                  >
                    {isUser ? (
                      <User className="h-4 w-4" />
                    ) : (
                      <Bot className="h-4 w-4" />
                    )}
                  </div>

                  <div
                    className={`max-w-[82%] rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                      isUser
                        ? 'bg-electric-500 text-white'
                        : 'border border-slate-200 bg-slate-50 text-slate-800'
                    }`}
                  >
                    <p>{msg.text}</p>
                    <p
                      className={`mt-1.5 text-[10px] ${
                        isUser ? 'text-blue-100' : 'text-slate-400'
                      }`}
                    >
                      {msg.timestamp}
                    </p>
                  </div>
                </div>
              );
            })}

            {isReplying ? (
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Bot className="h-4 w-4 text-electric-500" />
                <span>Evaluating business financial metrics...</span>
              </div>
            ) : null}
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-slate-100 p-3.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about your cash flow, expenses, or customer payments..."
              className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-electric-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-electric-500/20"
            />
            <button
              type="submit"
              disabled={!input.trim() || isReplying}
              className="inline-flex items-center gap-1.5 rounded-lg bg-electric-500 px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-electric-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Send className="h-3.5 w-3.5" />
              Send
            </button>
          </form>
        </section>
      </div>
    </DashboardLayout>
  );
}
