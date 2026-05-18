// src/types/finance.types.ts

export type TransactionCategory = 
  | 'Housing' 
  | 'Food' 
  | 'Transportation' 
  | 'Entertainment' 
  | 'Income';

export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  date: string; // ISO format (YYYY-MM-DD)
  amount: number;
  category: TransactionCategory;
  type: TransactionType;
  description: string;
}

export type UserRole = 'admin' | 'viewer';