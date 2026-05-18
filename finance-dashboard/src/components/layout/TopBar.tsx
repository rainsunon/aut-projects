import { UserCircle, ShieldCheck, Eye } from 'lucide-react';
import { useFinanceStore } from '../../store/useFinanceStore';
import { ThemeToggle } from './ThemeToggle';

export const TopBar = () => {
  const { role, setRole } = useFinanceStore();

  return (
    <header className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md flex items-center justify-between px-8 sticky top-0 z-20 transition-colors">
      
      {/* 1. Page Title */}
      <div className="flex items-center gap-4">
        <h2 className="text-sm font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
          Overview
        </h2>
      </div>

      {/* 2. Controls & Profile */}
      <div className="flex items-center gap-4 md:gap-8">
        
        {/* Role Switcher */}
        <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
          <button 
            onClick={() => setRole('admin')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              role === 'admin' 
                ? 'bg-white dark:bg-slate-700 shadow-sm text-blue-600 dark:text-blue-400' 
                : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            <ShieldCheck size={14} /> ADMIN
          </button>
          <button 
            onClick={() => setRole('viewer')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              role === 'viewer' 
                ? 'bg-white dark:bg-slate-700 shadow-sm text-blue-600 dark:text-blue-400' 
                : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            <Eye size={14} /> VIEWER
          </button>
        </div>

        {/* Divider */}
        <div className="h-6 w-px bg-slate-200 dark:bg-slate-800 hidden sm:block" />

        {/* Theme & User Profile */}
        <div className="flex items-center gap-4">
          <ThemeToggle />
          <div className="hidden sm:flex items-center gap-3 pl-2 border-l border-slate-100 dark:border-slate-800">
            <div className="text-right">
              {/* DYNAMIC NAME LOGIC: Switches based on current role state */}
              <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                {role === 'admin' ? 'Aravindan' : 'Guest User'}
              </p>
              <p className="text-[10px] text-slate-400 uppercase font-semibold tracking-tight">
                {role}
              </p>
            </div>
            <UserCircle size={32} className="text-slate-300 dark:text-slate-600" />
          </div>
        </div>
      </div>
    </header>
  );
};