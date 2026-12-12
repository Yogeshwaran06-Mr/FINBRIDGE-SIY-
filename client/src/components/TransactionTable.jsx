import { ArrowDownLeft, ArrowUpRight, RefreshCw } from 'lucide-react';
import { formatDisplayDate, formatINR } from '../utils/formatters';
import EmptyState from './EmptyState';

const TYPE_STYLES = {
  INCOME: {
    label: 'Income',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    amountColor: 'text-emerald-700',
    sign: '+',
    icon: ArrowDownLeft,
  },
  EXPENSE: {
    label: 'Expense',
    badge: 'bg-slate-100 text-slate-700 border-slate-200',
    amountColor: 'text-slate-900',
    sign: '-',
    icon: ArrowUpRight,
  },
  REPAYMENT: {
    label: 'Repayment',
    badge: 'bg-blue-50 text-electric-600 border-blue-200',
    amountColor: 'text-electric-600',
    sign: '-',
    icon: RefreshCw,
  },
};

function getStatusBadge(status = 'Completed') {
  const normalized = status.toLowerCase();
  if (normalized.includes('delayed') || normalized.includes('upcoming')) {
    return 'bg-amber-50 text-amber-700 border-amber-200';
  }
  if (normalized.includes('flag') || normalized.includes('duplicate')) {
    return 'bg-rose-50 text-rose-700 border-rose-200';
  }
  return 'bg-emerald-50 text-emerald-700 border-emerald-200';
}

export default function TransactionTable({
  transactions = [],
  compact = false,
  emptyAction,
}) {
  if (!transactions.length) {
    return (
      <EmptyState
        title="No matching transactions"
        description="No transactions matched your active search or filter criteria."
        action={emptyAction}
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[680px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <th className="px-4 py-3">Date</th>
            <th className="px-4 py-3">Description</th>
            <th className="px-4 py-3">Category</th>
            <th className="px-4 py-3">Type</th>
            <th className="px-4 py-3 text-right">Amount (INR)</th>
            <th className="px-4 py-3 text-right">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {transactions.map((tx, idx) => {
            const typeInfo = TYPE_STYLES[tx.type] || TYPE_STYLES.EXPENSE;
            const TypeIcon = typeInfo.icon;

            return (
              <tr
                key={tx.id || tx.referenceId || idx}
                className="transition-colors hover:bg-slate-50/70"
              >
                <td className="whitespace-nowrap px-4 py-3 text-xs font-medium text-slate-600 tabular-nums">
                  {formatDisplayDate(tx.transactionDate)}
                </td>
                <td className="px-4 py-3">
                  <div className="max-w-xs truncate font-medium text-slate-900">
                    {tx.description}
                  </div>
                  {!compact && tx.referenceId ? (
                    <div className="mt-0.5 text-[11px] text-slate-400">
                      Ref: {tx.referenceId}
                    </div>
                  ) : null}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-600">
                  {tx.category}
                </td>
                <td className="whitespace-nowrap px-4 py-3">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${typeInfo.badge}`}
                  >
                    <TypeIcon className="h-3 w-3" />
                    {typeInfo.label}
                  </span>
                </td>
                <td
                  className={`whitespace-nowrap px-4 py-3 text-right font-semibold tabular-nums ${typeInfo.amountColor}`}
                >
                  {typeInfo.sign}
                  {formatINR(tx.amount)}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  <span
                    className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${getStatusBadge(
                      tx.status
                    )}`}
                  >
                    {tx.status || 'Completed'}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
