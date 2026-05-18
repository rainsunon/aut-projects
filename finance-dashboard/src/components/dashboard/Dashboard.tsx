import { SummaryCards } from './SummaryCards';
import { TrendChart } from './TrendChart';
import { CategoryChart } from './CategoryChart';
import { InsightsGrid } from './InsightsGrid';
import { TransactionList } from '../transactions/TransactionList';

export const Dashboard = () => {
  return (
    <div className="space-y-10 pb-20 animate-in fade-in slide-in-from-bottom-4 duration-1000">
      
      <div>
        <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
          Financial Dashboard
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          Real-time insights and transaction management.
        </p>
      </div>

      <SummaryCards />

      <section>
        <div className="flex items-center gap-2 mb-4">
          <div className="h-1 w-4 bg-blue-500 rounded-full" />
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">Smart Insights</h3>
        </div>
        <InsightsGrid />
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <TrendChart />
        <CategoryChart />
      </div>

      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 p-6 shadow-sm">
        <div className="mb-6">
          <h3 className="text-lg font-bold text-slate-800 dark:text-white">Transaction History</h3>
          <p className="text-sm text-slate-400">Filter, search, and manage your records.</p>
        </div>
        <TransactionList />
      </section>

    </div>
  );
};