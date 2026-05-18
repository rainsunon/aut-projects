import { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useFinanceStore } from '../../store/useFinanceStore';
import { useThemeStore } from '../../store/useThemeStore';
import { getMonthlyTrendData, formatCurrency } from '../../utils/financeUtils';

export const TrendChart = () => {
  const { transactions, role } = useFinanceStore();
  const { darkMode } = useThemeStore();

  const data = useMemo(() => {
    if (!transactions) return [];
    const allData = getMonthlyTrendData(transactions);
    
    // DATA SCOPING LOGIC: 
    // Admin sees everything. Viewer only sees the last 3 months.
    return role === 'admin' ? allData : allData.slice(-3);
  }, [transactions, role]);

  const gridColor = darkMode ? '#1e293b' : '#f1f5f9';
  const axisColor = darkMode ? '#64748b' : '#94a3b8';

  return (
    <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm h-96 flex flex-col transition-colors duration-300 relative overflow-hidden">
      
      {/* Header with Role Badge */}
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-bold text-slate-800 dark:text-white">Cash Flow Trend</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {role === 'admin' ? 'Full financial history' : 'Recent 3-month snapshot'}
          </p>
        </div>
        {role === 'viewer' && (
          <span className="px-2 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-slate-500 uppercase tracking-wider border border-slate-200 dark:border-slate-700">
            Limited View
          </span>
        )}
      </div>

      <div className="flex-1 w-full min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
            <defs>
              <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: axisColor, fontSize: 11, fontWeight: 500 }} dy={10} />
            <YAxis axisLine={false} tickLine={false} tick={{ fill: axisColor, fontSize: 11, fontWeight: 500 }} 
                   tickFormatter={(val: number) => val >= 1000 ? `₹${val / 1000}k` : `₹${val}`} />
            
            <Tooltip 
              contentStyle={{ 
                borderRadius: '12px', border: 'none', 
                backgroundColor: darkMode ? '#0f172a' : '#ffffff',
                boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.2)',
                color: darkMode ? '#f8fafc' : '#1e293b'
              }}
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              formatter={(val: any) => formatCurrency(Number(val ?? 0))} 
            />

            <Legend verticalAlign="top" align="right" iconType="circle" height={36} wrapperStyle={{ fontSize: '12px', fontWeight: 'bold', color: axisColor }} />

            <Area type="monotone" dataKey="income" stroke="#10b981" strokeWidth={3} fill="url(#colorIncome)" name="Income" />
            <Area type="monotone" dataKey="expenses" stroke="#ef4444" strokeWidth={3} fill="url(#colorExpense)" name="Expenses" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};