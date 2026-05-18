import { create } from 'zustand';
import { persist } from 'zustand/middleware'; // 1. Import the middleware
import type { Transaction, UserRole } from '../types/finance.types';
import { mockTransactions } from '../data/mockData';

interface FinanceState {
  transactions: Transaction[];
  role: UserRole;
  setRole: (role: UserRole) => void;
  addTransaction: (transaction: Transaction) => void;
  deleteTransaction: (id: string) => void;
}

// 2. Add the extra () for middleware compatibility
export const useFinanceStore = create<FinanceState>()(
  persist(
    (set) => ({
      transactions: mockTransactions,
      role: 'admin',

      setRole: (newRole) => set({ role: newRole }),

      addTransaction: (newTx) => 
        set((state) => ({ 
          transactions: [newTx, ...state.transactions] 
        })),

      deleteTransaction: (id) => 
        set((state) => ({
          transactions: state.transactions.filter((tx) => tx.id !== id)
        })),
    }),
    {
      name: 'finance-app-data', // 3. Unique key for your local storage
    }
  )
);

