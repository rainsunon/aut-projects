import { TopBar } from './components/layout/TopBar';
import { SummaryCards } from './components/dashboard/SummaryCards';
import { TrendChart } from './components/dashboard/TrendChart';
import { CategoryChart } from './components/dashboard/CategoryChart';
import { TransactionList } from './components/transactions/TransactionList';
import { Card } from './components/ui/Card';
import { InsightsGrid } from './components/dashboard/InsightsGrid';

// CRITICAL: Import the ThemeWatcher logic
import { ThemeWatcher } from './components/layout/Themewatcher';

function App() {
  return (
    <>
      {/* 1. Theme Logic (Invisible) */}
      <ThemeWatcher />

      {/* 2. Main Wrapper - Added dark: classes and transition */}
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans selection:bg-blue-100 transition-colors duration-300">
        
        {/* 3. Global Navigation */}
        <TopBar />

        <main className="max-w-7xl mx-auto p-6 space-y-8 animate-in fade-in duration-700">
          
          {/* 4. Top Level Financial Summary */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <SummaryCards />
          </section>

          {/* 5. Logical Insights */}
          <section>
            <InsightsGrid />
          </section>

          {/* 6. Visual Analytics */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <TrendChart />
            <CategoryChart />
          </section>

          {/* 7. Detailed Transaction Management */}
          <Card 
            title="Transaction History" 
            subtitle="Search, filter, and manage your financial records"
            // Ensure your Card component also has dark: classes inside it
            className="shadow-md border-slate-200/60 dark:border-slate-800 dark:bg-slate-900"
          >
            <TransactionList />
          </Card>
          
        </main>

        <footer className="py-8 text-center text-slate-400 text-xs">
          <p>© 2026 Personal Finance Dashboard • Built with React & Recharts</p>
        </footer>
      </div>
    </>
  );
}

export default App;