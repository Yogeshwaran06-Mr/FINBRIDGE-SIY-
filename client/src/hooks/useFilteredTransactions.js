import { useMemo } from 'react';

export default function useFilteredTransactions(
  transactions = [],
  { searchQuery = '', typeFilter = 'ALL', categoryFilter = 'ALL', startDate = '', endDate = '' }
) {
  const categories = useMemo(() => {
    const set = new Set(transactions.map((tx) => tx.category));
    return ['ALL', ...Array.from(set)];
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      if (typeFilter !== 'ALL' && tx.type !== typeFilter) return false;
      if (categoryFilter !== 'ALL' && tx.category !== categoryFilter) return false;
      if (startDate && tx.transactionDate < startDate) return false;
      if (endDate && tx.transactionDate > endDate) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${tx.description} ${tx.category} ${tx.referenceId}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [transactions, typeFilter, categoryFilter, startDate, endDate, searchQuery]);

  const totals = useMemo(() => {
    return filteredTransactions.reduce(
      (acc, tx) => {
        const amt = Number(tx.amount) || 0;
        if (tx.type === 'INCOME') acc.income += amt;
        else acc.outflow += amt;
        return acc;
      },
      { income: 0, outflow: 0 }
    );
  }, [filteredTransactions]);

  return {
    categories,
    filteredTransactions,
    totals,
  };
}
