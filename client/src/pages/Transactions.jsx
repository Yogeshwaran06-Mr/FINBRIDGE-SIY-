import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  FileSpreadsheet,
  Filter,
  Plus,
  Search,
  Upload,
  X,
} from 'lucide-react';
import TransactionTable from '../components/TransactionTable';
import { useAuth } from '../context/AuthContext';
import useFilteredTransactions from '../hooks/useFilteredTransactions';
import DashboardLayout from '../layouts/DashboardLayout';
import { formatINR } from '../utils/formatters';

const REQUIRED_CSV_HEADERS = [
  'transactionDate',
  'type',
  'category',
  'amount',
  'description',
  'referenceId',
];

function parseAndValidateCsv(text) {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    return {
      ok: false,
      error: 'CSV must contain a header row and at least one transaction row.',
    };
  }

  const headers = lines[0].split(',').map((h) => h.trim());
  const missingHeaders = REQUIRED_CSV_HEADERS.filter((req) => !headers.includes(req));
  if (missingHeaders.length > 0) {
    return {
      ok: false,
      error: `Missing required CSV columns: ${missingHeaders.join(', ')}. Expected: ${REQUIRED_CSV_HEADERS.join(',')}`,
    };
  }

  const indexMap = Object.fromEntries(headers.map((h, i) => [h, i]));
  const parsedRows = [];
  const rowErrors = [];

  for (let i = 1; i < lines.length; i += 1) {
    const cols = lines[i].split(',').map((c) => c.trim());
    if (cols.length < REQUIRED_CSV_HEADERS.length) {
      rowErrors.push(`Row ${i + 1}: expected ${REQUIRED_CSV_HEADERS.length} columns.`);
      continue;
    }

    const transactionDate = cols[indexMap.transactionDate];
    const type = cols[indexMap.type]?.toUpperCase();
    const category = cols[indexMap.category];
    const amountNum = Number(cols[indexMap.amount]);
    const description = cols[indexMap.description];
    const referenceId = cols[indexMap.referenceId];

    if (!/^\d{4}-\d{2}-\d{2}$/.test(transactionDate)) {
      rowErrors.push(`Row ${i + 1}: invalid date "${transactionDate}" (expected YYYY-MM-DD).`);
      continue;
    }
    if (!['INCOME', 'EXPENSE', 'REPAYMENT'].includes(type)) {
      rowErrors.push(`Row ${i + 1}: invalid type "${type}".`);
      continue;
    }
    if (!Number.isFinite(amountNum) || amountNum <= 0) {
      rowErrors.push(`Row ${i + 1}: amount must be a positive number.`);
      continue;
    }
    if (!category || !description || !referenceId) {
      rowErrors.push(`Row ${i + 1}: category, description, and referenceId are required.`);
      continue;
    }

    parsedRows.push({
      id: `csv-${Date.now()}-${i}`,
      transactionDate,
      type,
      category,
      amount: amountNum,
      description,
      referenceId,
      status: 'CSV Preview',
    });
  }

  if (parsedRows.length === 0) {
    return {
      ok: false,
      error: rowErrors[0] || 'No valid transactions found in the selected CSV file.',
    };
  }

  return { ok: true, rows: parsedRows, rowErrors };
}

export default function Transactions() {
  const [searchParams] = useSearchParams();
  const fileInputRef = useRef(null);
  const { activeSampleProfile, sampleProfileId } = useAuth();

  const [transactions, setTransactions] = useState(
    activeSampleProfile.transactions
  );
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const [showAddModal, setShowAddModal] = useState(false);
  const [newTx, setNewTx] = useState({
    transactionDate: '2026-12-09',
    type: 'INCOME',
    category: 'Retail Sales',
    amount: '',
    description: '',
    referenceId: '',
  });
  const [addError, setAddError] = useState('');
  const [csvFeedback, setCsvFeedback] = useState(null);

  useEffect(() => {
    setTransactions(activeSampleProfile.transactions);
    setCategoryFilter('ALL');
    setCsvFeedback(null);
  }, [sampleProfileId, activeSampleProfile]);

  const { categories, filteredTransactions, totals } = useFilteredTransactions(
    transactions,
    { searchQuery, typeFilter, categoryFilter, startDate, endDate }
  );

  const handleResetFilters = () => {
    setSearchQuery('');
    setTypeFilter('ALL');
    setCategoryFilter('ALL');
    setStartDate('');
    setEndDate('');
  };

  const handleCsvSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.csv')) {
      setCsvFeedback({
        type: 'error',
        title: 'Unsupported File Type',
        message: 'Please select a valid .csv ledger file.',
      });
      return;
    }

    const text = await file.text();
    const result = parseAndValidateCsv(text);

    if (!result.ok) {
      setCsvFeedback({
        type: 'error',
        title: `Validation failed for ${file.name}`,
        message: result.error,
      });
    } else {
      setTransactions(result.rows);
      setCsvFeedback({
        type: 'placeholder',
        title: `${file.name} validated locally (${result.rows.length} rows loaded into preview)`,
        message:
          'Development Placeholder: Backend upload endpoint (POST /api/transactions/upload) is not yet built. Rows are displayed in your local browser preview only and have NOT been saved to a remote database.',
      });
    }
    e.target.value = '';
  };

  const handleAddSubmit = (e) => {
    e.preventDefault();
    const amt = Number(newTx.amount);
    if (!newTx.transactionDate) {
      setAddError('Transaction date is required.');
      return;
    }
    if (!newTx.category.trim() || !newTx.description.trim()) {
      setAddError('Category and description are required.');
      return;
    }
    if (!Number.isFinite(amt) || amt <= 0) {
      setAddError('Please enter a positive INR amount.');
      return;
    }

    const created = {
      id: `local-${Date.now()}`,
      transactionDate: newTx.transactionDate,
      type: newTx.type,
      category: newTx.category.trim(),
      amount: amt,
      description: newTx.description.trim(),
      referenceId:
        newTx.referenceId.trim() || `LOCAL-${Date.now().toString().slice(-6)}`,
      status: 'Local Preview',
    };

    setTransactions((prev) => [created, ...prev]);
    setShowAddModal(false);
    setAddError('');
    setNewTx({
      transactionDate: '2026-12-09',
      type: 'INCOME',
      category: 'Retail Sales',
      amount: '',
      description: '',
      referenceId: '',
    });
  };

  return (
    <DashboardLayout
      title="Transactions Management"
      subtitle={`Viewing sample entries from ${activeSampleProfile.sourceFile} or local CSV preview`}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
    >
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-card lg:col-span-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-electric-500">
                <FileSpreadsheet className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  CSV Ledger Upload &amp; Local Validator
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Try uploading{' '}
                  <code className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-700">
                    dataset/healthy_business.csv
                  </code>
                  ,{' '}
                  <code className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-700">
                    stressed_business.csv
                  </code>{' '}
                  or{' '}
                  <code className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-700">
                    irregular_business.csv
                  </code>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,text/csv"
                onChange={handleCsvSelect}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-lg border border-electric-500 bg-electric-500 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-electric-600"
              >
                <Upload className="h-3.5 w-3.5" />
                Upload CSV
              </button>
              <button
                type="button"
                onClick={() => setShowAddModal(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Transaction
              </button>
            </div>
          </div>

          {csvFeedback ? (
            <div
              className={`mt-4 flex items-start gap-2.5 rounded-lg border p-3 text-xs ${
                csvFeedback.type === 'error'
                  ? 'border-rose-200 bg-rose-50 text-rose-800'
                  : 'border-amber-200 bg-amber-50 text-amber-900'
              }`}
            >
              {csvFeedback.type === 'error' ? (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              ) : (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              )}
              <div className="flex-1">
                <p className="font-semibold">{csvFeedback.title}</p>
                <p className="mt-0.5 leading-relaxed">{csvFeedback.message}</p>
              </div>
              <button
                type="button"
                onClick={() => setCsvFeedback(null)}
                className="text-slate-400 hover:text-slate-700"
                aria-label="Dismiss CSV notice"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : null}
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-card lg:col-span-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Filtered View Summary
            </span>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
              {filteredTransactions.length} entries
            </span>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-lg bg-emerald-50/70 p-3 border border-emerald-100">
              <p className="text-[11px] font-medium text-emerald-700">Inflows</p>
              <p className="mt-1 text-base font-bold text-emerald-800 tabular-nums">
                {formatINR(totals.income)}
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 p-3 border border-slate-200">
              <p className="text-[11px] font-medium text-slate-600">Outflows</p>
              <p className="mt-1 text-base font-bold text-slate-900 tabular-nums">
                {formatINR(totals.outflow)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters Row */}
      <div className="mt-6 rounded-xl border border-slate-200 bg-white p-4 shadow-card">
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-[200px] flex-1">
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              Search Ledger
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Description, category, or reference ID..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-8 pr-3 text-xs text-slate-800 focus:border-electric-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="w-full sm:w-40">
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              Income / Expense
            </label>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 focus:border-electric-500 focus:bg-white focus:outline-none"
            >
              <option value="ALL">All Types</option>
              <option value="INCOME">Income</option>
              <option value="EXPENSE">Expense</option>
              <option value="REPAYMENT">Repayment</option>
            </select>
          </div>

          <div className="w-full sm:w-44">
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              Category
            </label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 focus:border-electric-500 focus:bg-white focus:outline-none"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'ALL' ? 'All Categories' : cat}
                </option>
              ))}
            </select>
          </div>

          <div className="w-full sm:w-36">
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              From Date
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs text-slate-800 focus:border-electric-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="w-full sm:w-36">
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              To Date
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs text-slate-800 focus:border-electric-500 focus:bg-white focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
          >
            <Filter className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-card">
        <TransactionTable
          transactions={filteredTransactions}
          emptyAction={
            <button
              type="button"
              onClick={handleResetFilters}
              className="rounded-lg bg-electric-500 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-electric-600"
            >
              Clear All Filters
            </button>
          }
        />
      </div>

      {/* Add Transaction Modal */}
      {showAddModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-elevated">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Add Transaction (Local Preview)
                </h3>
                <p className="text-xs text-slate-500">
                  Adds to your current browser session only (not saved to backend DB).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {addError ? (
              <div className="mb-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {addError}
              </div>
            ) : null}

            <form onSubmit={handleAddSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Date
                  </label>
                  <input
                    type="date"
                    value={newTx.transactionDate}
                    onChange={(e) =>
                      setNewTx((p) => ({ ...p, transactionDate: e.target.value }))
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-electric-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Type
                  </label>
                  <select
                    value={newTx.type}
                    onChange={(e) =>
                      setNewTx((p) => ({ ...p, type: e.target.value }))
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-electric-500 focus:outline-none"
                  >
                    <option value="INCOME">INCOME</option>
                    <option value="EXPENSE">EXPENSE</option>
                    <option value="REPAYMENT">REPAYMENT</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Category
                  </label>
                  <input
                    type="text"
                    value={newTx.category}
                    onChange={(e) =>
                      setNewTx((p) => ({ ...p, category: e.target.value }))
                    }
                    placeholder="e.g. Retail Sales"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-electric-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Amount (INR)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={newTx.amount}
                    onChange={(e) =>
                      setNewTx((p) => ({ ...p, amount: e.target.value }))
                    }
                    placeholder="5000"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-electric-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Description
                </label>
                <input
                  type="text"
                  value={newTx.description}
                  onChange={(e) =>
                    setNewTx((p) => ({ ...p, description: e.target.value }))
                  }
                  placeholder="Short narration of payment or sale"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-electric-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Reference ID (Optional)
                </label>
                <input
                  type="text"
                  value={newTx.referenceId}
                  onChange={(e) =>
                    setNewTx((p) => ({ ...p, referenceId: e.target.value }))
                  }
                  placeholder="FB-20261209-99"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-electric-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-electric-500 px-4 py-2 text-xs font-semibold text-white hover:bg-electric-600"
                >
                  Add to Preview
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </DashboardLayout>
  );
}
