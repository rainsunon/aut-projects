import { useMemo } from 'react';
import { Lightbulb, TrendingUp, TrendingDown, ShieldAlert } from 'lucide-react';
import { useFinanceStore } from '../../store/useFinanceStore';
import { formatCurrency } from '../../utils/financeUtils';

export const InsightsGrid = () => {
  // 1. Pull role along with transactions
  const { transactions, role } = useFinanceStore();

  const insights = useMemo(() => {
    // Only perform heavy calculations if user is an Admin
    if (role !== 'admin' || transactions.length === 0) return null;

    const expenses = transactions.filter(t => t.type === 'expense');
    const incomeTotal = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    if (expenses.length === 0) return null;

    const categoryTotals = expenses.reduce((acc: Record<string, number>, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {});
    
    const topCategoryEntry = Object.entries(categoryTotals).reduce((a, b) => a[1] > b[1] ? a : b);

    const totalExp = expenses.reduce((sum, t) => sum + t.amount, 0);
    const savingsRate = incomeTotal > 0 ? ((incomeTotal - totalExp) / incomeTotal) * 100 : 0;

    return { 
      categoryName: topCategoryEntry[0], 
      categoryAmount: topCategoryEntry[1], 
      savingsRate 
    };
  }, [transactions, role]);

  // 2. VIEWER UI: Show a "Locked" state instead of data
  if (role === 'viewer') {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-slate-50/50 dark:bg-slate-900/30 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl transition-all">
        <div className="p-3 bg-white dark:bg-slate-800 rounded-full shadow-sm mb-3">
          <ShieldAlert className="text-slate-400 dark:text-slate-500" size={28} strokeWidth={1.5} />
        </div>
        <h3 className="text-sm font-bold text-slate-700 dark:text-slate-200 uppercase tracking-widest">
          Advanced Insights Locked
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 text-center max-w-xs leading-relaxed">
          Predictive analytics and spending breakdowns are restricted. <br /> 
          <span className="font-bold text-blue-600 dark:text-blue-400">Switch to Admin</span> to view full financial health reports.
        </p>
      </div>
    );
  }

  // 3. ADMIN UI: Show the calculated insights
  if (!insights) return null;
  const isPositive = insights.savingsRate > 0;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Highest Spending Card */}
      <div className="flex items-start gap-4 p-5 bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-900/20 rounded-2xl transition-all hover:shadow-md">
        <div className="p-2 bg-white dark:bg-amber-900/40 rounded-lg shadow-sm">
          <Lightbulb className="text-amber-600 dark:text-amber-400 shrink-0" size={24} />
        </div>
        <div>
          <p className="text-sm font-bold text-amber-900 dark:text-amber-100 uppercase tracking-tight">Highest Spending</p>
          <p className="text-xs text-amber-700 dark:text-amber-300/80 leading-relaxed mt-1">
            You've spent the most on <span className="font-bold text-amber-900 dark:text-white">{insights.categoryName}</span> ({formatCurrency(Number(insights.categoryAmount))}).
          </p>
        </div>
      </div>

      {/* Savings Rate Card */}
      <div className={`flex items-start gap-4 p-5 border rounded-2xl transition-all hover:shadow-md ${
        isPositive 
          ? 'bg-emerald-50 border-emerald-100 dark:bg-emerald-900/10 dark:border-emerald-900/20' 
          : 'bg-rose-50 border-rose-100 dark:bg-rose-900/10 dark:border-rose-900/20'
      }`}>
        <div className="p-2 bg-white dark:bg-slate-900 rounded-lg shadow-sm">
          {isPositive 
            ? <TrendingUp className="text-emerald-600 dark:text-emerald-400 shrink-0" size={24} /> 
            : <TrendingDown className="text-rose-600 dark:text-rose-400 shrink-0" size={24} />
          }
        </div>
        <div>
          <p className={`text-sm font-bold uppercase tracking-tight ${isPositive ? 'text-emerald-900 dark:text-emerald-100' : 'text-rose-900 dark:text-rose-100'}`}>
            Savings Rate
          </p>
          <p className={`text-xs leading-relaxed mt-1 ${isPositive ? 'text-emerald-700 dark:text-emerald-300/80' : 'text-rose-700 dark:text-rose-300/80'}`}>
            You saved <span className="font-bold text-slate-900 dark:text-white">{insights.savingsRate.toFixed(1)}%</span> of your income this period.
          </p>
        </div>
      </div>
    </div>
  );
};