import { useFinanceStore } from '../../store/useFinanceStore';
import { getFinancialSummary, formatCurrency } from '../../utils/financeUtils';
import { Wallet, ArrowUpCircle, ArrowDownCircle, Lock } from 'lucide-react';

export const SummaryCards = () => {
  // Pull both transactions AND role from the store
  const { transactions, role } = useFinanceStore();
  const { totalIncome, totalExpenses, balance } = getFinancialSummary(transactions);

  const cards = [
    { 
      title: 'Total Balance', 
      amount: balance, 
      icon: Wallet, 
      color: 'text-blue-600 dark:text-blue-400', 
      bg: 'bg-blue-50 dark:bg-blue-900/20' 
    },
    { 
      title: 'Total Income', 
      amount: totalIncome, 
      icon: ArrowUpCircle, 
      color: 'text-emerald-600 dark:text-emerald-400', 
      bg: 'bg-emerald-50 dark:bg-emerald-900/20' 
    },
    { 
      title: 'Total Expenses', 
      amount: totalExpenses, 
      icon: ArrowDownCircle, 
      color: 'text-rose-600 dark:text-rose-400', 
      bg: 'bg-rose-50 dark:bg-rose-900/20' 
    },
  ];

  return (
    <>
      {cards.map((card) => (
        <div 
          key={card.title} 
          className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 flex items-center gap-4 transition-all duration-300 relative overflow-hidden group"
        >
          {/* Icon Container */}
          <div className={`${card.bg} p-3 rounded-xl shadow-sm`}>
            <card.icon className={card.color} size={24} />
          </div>
          
          <div className="flex-1">
            <p className="text-sm text-slate-500 dark:text-slate-400 font-bold uppercase tracking-tight">
              {card.title}
            </p>
            
            {/* THE PRIVACY BLUR LOGIC */}
            <p className={`text-2xl font-black text-slate-900 dark:text-white mt-0.5 transition-all duration-700 ${
              role === 'viewer' 
                ? 'blur-lg select-none opacity-40 cursor-not-allowed' 
                : 'blur-0 opacity-100'
            }`}>
              {formatCurrency(card.amount)}
            </p>
          </div>

          {/* Optional: Show a small lock icon for viewers */}
          {role === 'viewer' && (
            <div className="absolute right-4 top-4 text-slate-300 dark:text-slate-600 animate-pulse">
              <Lock size={14} />
            </div>
          )}
        </div>
      ))}
    </>
  );
};