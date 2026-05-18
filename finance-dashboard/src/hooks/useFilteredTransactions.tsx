import { useMemo, useState } from 'react';
import { useFinanceStore } from '../store/useFinanceStore';
import type { TransactionCategory } from '../types/finance.types';

export const useFilteredTransactions = () => {
  const { transactions } = useFinanceStore();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<TransactionCategory | 'All'>('All');

  const filteredData = useMemo(() => {
    return transactions.filter((tx) => {
      const matchesSearch = tx.description.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = category === 'All' || tx.category === category;
      return matchesSearch && matchesCategory;
    });
  }, [transactions, search, category]);

  return {
    search,
    setSearch,
    category,
    setCategory,
    filteredData
  };
};