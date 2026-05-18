import { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useFinanceStore } from '../../store/useFinanceStore';
import { getCategoryData, formatCurrency } from '../../utils/financeUtils';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export const CategoryChart = () => {
  const { transactions, role } = useFinanceStore();
  
  const data = useMemo(() => {
    if (!transactions) return [];
    const fullData = getCategoryData(transactions);
    
    // DATA SCOPING LOGIC:
    // Admin sees all categories. Viewer only sees the Top 3 spending areas.
    return role === 'admin' ? fullData : fullData.slice(0, 3);
  }, [transactions, role]);

  return (
    <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm h-96 flex flex-col transition-colors duration-300">
      
      <div className="flex justify-between items-start mb-6">
        <div>
          <h3 className="text-lg font-bold text-slate-800 dark:text-white">Spending Breakdown</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {role === 'admin' ? 'All expenditure categories' : 'Top 3 spending categories'}
          </p>
        </div>
        {role === 'viewer' && (
          <span className="px-2 py-1 rounded-md bg-amber-50 dark:bg-amber-900/10 text-[10px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider border border-amber-100 dark:border-amber-900/30">
            Sample Data
          </span>
        )}
      </div>

      <div className="flex-1 w-full min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ left: -20, right: 30, top: 0, bottom: 0 }}>
            <XAxis type="number" hide />
            <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} 
                   tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 500 }} width={120} />
            
            <Tooltip 
              cursor={{ fill: 'transparent' }}
              contentStyle={{ 
                borderRadius: '12px', border: 'none', 
                backgroundColor: '#1e293b', color: '#f8fafc',
                boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.3)' 
              }} 
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              formatter={(value: any) => [formatCurrency(Number(value ?? 0)), 'Amount']}
            />

            <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={18}>
              {data.map((_, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} fillOpacity={0.8} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};