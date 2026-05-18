import { Trash2, OctagonAlert, Lock } from 'lucide-react';
import { formatCurrency } from '../../utils/financeUtils';
import type { Transaction, UserRole } from '../../types/finance.types';

interface TransactionTableProps {
  transactions: Transaction[];
  role: UserRole;
  onDelete: (id: string) => void;
}

export const TransactionTable = ({ transactions, role, onDelete }: TransactionTableProps) => {
  return (
    <div className="overflow-x-auto border border-slate-100 dark:border-slate-800 rounded-2xl shadow-sm bg-white dark:bg-slate-950/20">
      <table className="w-full text-left border-collapse min-w-175">
        <thead className="bg-slate-50/80 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400 text-[10px] uppercase font-bold tracking-widest border-b border-slate-100 dark:border-slate-800">
          <tr>
            <th className="px-6 py-4">Date</th>
            <th className="px-6 py-4">Description</th>
            <th className="px-6 py-4 text-center">Category</th>
            <th className="px-6 py-4">Amount</th>
            <th className="px-6 py-4 text-right">
              {role === 'admin' ? 'Actions' : 'Status'}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
          {transactions.length > 0 ? (
            transactions.map((tx) => (
              <tr 
                key={tx.id} 
                className={`transition-colors group ${
                  role === 'admin' ? 'hover:bg-blue-50/30 dark:hover:bg-blue-900/10' : 'hover:bg-slate-50/50 dark:hover:bg-slate-800/30'
                }`}
              >
                <td className="px-6 py-5 text-sm text-slate-500 dark:text-slate-400 tabular-nums">
                  {tx.date}
                </td>
                <td className="px-6 py-5 text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {tx.description}
                </td>
                <td className="px-6 py-5 text-center">
                  <span className="px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-[10px] font-black uppercase tracking-tighter shadow-sm border border-blue-100/50 dark:border-blue-900/50">
                    {tx.category}
                  </span>
                </td>
                <td className={`px-6 py-5 text-sm font-black tabular-nums ${
                  tx.type === 'income' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                }`}>
                  {tx.type === 'income' ? '+' : '-'} {formatCurrency(tx.amount)}
                </td>
                
                <td className="px-6 py-5 text-right">
                  {role === 'admin' ? (
                    <button 
                      onClick={() => onDelete(tx.id)}
                      className="p-2 text-slate-300 dark:text-slate-600 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-lg transition-all"
                      title="Delete record"
                    >
                      <Trash2 size={16} />
                    </button>
                  ) : (
                    <div className="flex justify-end pr-2">
                      <Lock size={14} className="text-slate-300 dark:text-slate-700" />
                    </div>
                  )}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={5} className="py-20 text-center bg-white dark:bg-slate-900/50">
                <div className="flex flex-col items-center gap-3">
                  <OctagonAlert className="text-slate-200 dark:text-slate-700" size={48} strokeWidth={1} />
                  <p className="text-slate-400 dark:text-slate-500 font-medium">No transactions found.</p>
                </div>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};