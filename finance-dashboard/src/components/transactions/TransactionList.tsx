import { useState } from 'react';
import { Search, Filter, Download, Plus, Lock } from 'lucide-react';
import { useFinanceStore } from '../../store/useFinanceStore';
import { useFilteredTransactions } from '../../hooks/useFilteredTransactions';
import { exportToCSV } from '../../utils/financeUtils';
import { AddTransactionModal } from '../dashboard/AddTransactionModal';
import { TransactionTable } from './TransactionTable'; // Import your new component
import type { TransactionCategory } from '../../types/finance.types';

export const TransactionList = () => {
  const { role, deleteTransaction } = useFinanceStore();
  const { search, setSearch, category, setCategory, filteredData: filteredTransactions } = useFilteredTransactions();

  const categories: (TransactionCategory | 'All')[] = [
    'All', 'Housing', 'Food', 'Transportation', 'Entertainment', 'Income'
  ];
  
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="space-y-4">
      {/* 1. Toolbar Row */}
      <div className="flex flex-col lg:flex-row gap-4 justify-between items-center bg-slate-50/50 dark:bg-slate-900/20 p-3 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
        
        {/* Search & Filter */}
        <div className="flex flex-col md:flex-row gap-3 flex-1 w-full">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={18} />
            <input
              type="text"
              placeholder="Search by description..."
              className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all placeholder:text-slate-400"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          
          <div className="flex items-center gap-2 px-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus-within:ring-2 focus-within:ring-blue-500/20 transition-all">
            <Filter size={16} className="text-slate-400" />
            <select 
              className="appearance-none bg-transparent py-2.5 pl-1 pr-8 text-sm text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer font-bold min-w-32.5 bg-no-repeat bg-position-[right_0.25rem_center] transition-all"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2394a3b8' stroke-width='2.5'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='M19.5 8.25l-7.5 7.5-7.5-7.5'/%3E%3C/svg%3E")`,
                backgroundSize: '1rem'
              }}
              value={category}
              onChange={(e) => setCategory(e.target.value as TransactionCategory | 'All')}
            >
              {categories.map(cat => (
                <option key={cat} value={cat} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-medium">
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center gap-2 w-full lg:w-auto">
          <button 
            onClick={() => exportToCSV(filteredTransactions)}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all shadow-sm active:scale-95"
          >
            <Download size={18} className="text-blue-600 dark:text-blue-400" />
            Export
          </button>

          {role === 'admin' ? (
            <button 
              onClick={() => setIsModalOpen(true)}
              className="w-full sm:w-auto flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-lg shadow-blue-500/20 transition-all active:scale-95"
            >
              <Plus size={18} /> Add
            </button>
          ) : (
            <div className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-400 cursor-not-allowed">
              <Lock size={14} /> Locked
            </div>
          )}
        </div>
      </div>

      {/* 2. Table Section (Now a separate component!) */}
      <TransactionTable 
        transactions={filteredTransactions} 
        role={role} 
        onDelete={deleteTransaction} 
      />
      
      {/* 3. Audit Mode Banner */}
      {role === 'viewer' && (
        <div className="p-4 bg-blue-50/50 dark:bg-blue-900/10 rounded-xl border border-blue-100/50 dark:border-blue-900/20 text-center animate-in fade-in slide-in-from-bottom-2">
          <p className="text-xs text-blue-600 dark:text-blue-400 font-medium">
            You are viewing this dashboard in <strong>Audit Mode</strong>. Transaction modifications are restricted to Admin accounts.
          </p>
        </div>
      )}

      {/* 4. The Modal Overlay */}
      {isModalOpen && <AddTransactionModal onClose={() => setIsModalOpen(false)} />}
    </div>
  );
};