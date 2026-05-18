import type { Transaction } from '../types/finance.types';

// --- 1. GENERAL FORMATTERS ---

/**
 * Formats a number into Indian Rupee (INR) currency string
 */
export const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(amount);
};

// --- 2. CALCULATION UTILITIES ---

/**
 * Calculates the Total Income, Expenses, and current Balance
 */
export const getFinancialSummary = (transactions: Transaction[]) => {
  return transactions.reduce(
    (acc, tx) => {
      if (tx.type === 'income') {
        acc.totalIncome += tx.amount;
        acc.balance += tx.amount;
      } else {
        acc.totalExpenses += tx.amount;
        acc.balance -= tx.amount;
      }
      return acc;
    },
    { totalIncome: 0, totalExpenses: 0, balance: 0 }
  );
};

// --- 3. CHART DATA TRANSFORMATIONS ---

/**
 * Groups expenses by category for the Bar/Pie charts
 */
export const getCategoryData = (transactions: Transaction[]) => {
  const categories: Record<string, number> = {};
  
  transactions
    .filter(tx => tx.type === 'expense')
    .forEach(tx => {
      categories[tx.category] = (categories[tx.category] || 0) + tx.amount;
    });

  return Object.entries(categories).map(([name, value]) => ({ name, value }));
};

/**
 * Groups transactions by month for the Trend/Area charts
 */
export const getMonthlyTrendData = (transactions: Transaction[]) => {
  const months = [
    { label: 'Feb', index: '02' },
    { label: 'Mar', index: '03' },
    { label: 'Apr', index: '04' }
  ];
  
  return months.map(m => {
    const monthTransactions = transactions.filter(tx => 
      tx.date.startsWith(`2026-${m.index}`)
    );
    
    const income = monthTransactions
      .filter(tx => tx.type === 'income')
      .reduce((sum, tx) => sum + tx.amount, 0);
      
    const expenses = monthTransactions
      .filter(tx => tx.type === 'expense')
      .reduce((sum, tx) => sum + tx.amount, 0);

    return { 
      name: m.label, 
      income, 
      expenses,
      net: income - expenses 
    };
  });
};

// --- 4. EXPORT UTILITIES ---

/**
 * Converts transaction data to a CSV file and triggers a browser download
 */
export const exportToCSV = (transactions: Transaction[]) => {
  // 1. Define CSV Headers
  const headers = ['Date', 'Description', 'Category', 'Amount', 'Type'];

  // 2. Map data to rows (handling commas in descriptions)
  const rows = transactions.map(tx => [
    tx.date,
    `"${tx.description.replace(/"/g, '""')}"`, // Escape quotes and wrap in quotes
    tx.category,
    tx.amount.toFixed(2),
    tx.type.toUpperCase()
  ]);

  // 3. Join everything into a single string
  const csvString = [
    headers.join(','),
    ...rows.map(row => row.join(','))
  ].join('\n');

  // 4. Create a download link and trigger it
  const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  
  link.setAttribute('href', url);
  link.setAttribute('download', `financial_report_${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};