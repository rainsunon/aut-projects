Personal Finance Dashboard
A professional-grade, responsive financial tracking application built with React, TypeScript, and Tailwind CSS. This dashboard provides real-time insights into spending habits, income trends, and transaction history with robust role-based access control and a localized data set.

🚀 Key Features
Financial Summary Cards: Real-time calculation of Total Balance, Income, and Expenses using centralized state logic.

Interactive Visualizations:

Cash Flow Trend: An Area Chart with custom gradients showing monthly Income vs. Expenses.

Spending Breakdown: A vertical Bar Chart displaying expenses categorized by type for easy "leakage" identification.

Advanced Transaction Management:

Add Transactions: A responsive Modal interface for entering new income/expense records with dynamic category disabling.

Data Export: Instant Export to CSV functionality based on currently applied search and category filters.

Smart Filtering: Search by description and filter by category using a custom React Hook (useFilteredTransactions).

Role-Based Access Control (RBAC):

Admin Mode: Full access to view, add, and delete transactions.

Viewer (Audit) Mode: Read-only access with administrative actions hidden, inputs disabled, and visual "Audit Mode" indicators applied to the UI.

Native Dark Mode: Fully integrated theme toggling utilizing Tailwind's dark: variant classes for a seamless low-light viewing experience.

Automated Insights: Smart logic that identifies the highest spending category and calculates the periodic savings rate to provide actionable financial health checks.

🛠️ Tech Stack
Framework: React 18+ (Vite)

Language: TypeScript (Strict Mode)

State Management: Zustand (with Persistence via Middleware)

Styling: Tailwind CSS (with custom SVG UI overrides)

Charts: Recharts

Icons: Lucide React

📂 Project Structure
Plaintext
src/
├── components/
│   ├── dashboard/       # Summary Cards, Charts, Insights logic, and AddTransactionModal
│   ├── transactions/    # TransactionList (Toolbar/Logic) and TransactionTable (UI)
│   ├── layout/          # Navbar, Theme Toggle, and Role Switcher
│   └── ui/              # Reusable Atomic components (Card wrapper, etc.)
├── data/                # Localized Tamil Nadu mock data for robust stress testing
├── hooks/               # Custom logic (useFilteredTransactions)
├── store/               # Zustand state definitions and RBAC logic (useFinanceStore)
├── types/               # TypeScript interfaces and union types
├── utils/               # INR Currency formatting and CSV export logic
└── App.tsx              # Main Layout assembly and entry point
⚙️ Setup & Installation
Clone the repository:

Bash
git clone <your-repo-link>
cd finance-dashboard
Install dependencies:

Bash
npm install
Run the development server:

Bash
npm run dev
Build for production:

Bash
npm run build
🧠 Technical Decisions
"Code is for humans to read and machines to execute."

Zustand for State Management: Chosen over Redux for its minimal boilerplate and superior performance. I implemented the persist middleware to ensure user data, theme preferences, and RBAC roles survive browser refreshes.

Separation of Concerns (SoC): By strictly separating UI rendering from business logic (e.g., splitting TransactionList into a toolbar controller and a dedicated TransactionTable component), the project remains scalable and easy to read.

Custom Hooks Pattern: Extracted complex filtering and search logic into useFilteredTransactions. This keeps the UI components "dumb" (focusing on layout) and the business logic "smart" (focusing on data flow).

UX/UI Polish: Removed default browser styling (like native <select> arrows) in favor of custom SVG integrations. Ensured tables use tabular-nums for alignment and min-w to prevent layout collapse on mobile devices.

Defensive Programming: Implemented null-checks and safe fallbacks in all data-heavy components to prevent crashes on empty data states (e.g., empty search results displaying a custom fallback UI).

🔮 Future Roadmap
Backend Integration: Replace the current LocalStorage implementation with a Node.js/Express API and a MongoDB database.

Authentication: Implement JWT or OAuth (Google/GitHub) to replace the current client-side RBAC toggle.

Budgeting Alerts: Allow users to set monthly spending limits per category and receive visual alerts when approaching 80% of the limit.

📝 Assumptions
Currency: All financial data is dynamically formatted to the Indian Rupee (INR).

Data Set: The application is pre-populated with 50 localized  transactions spanning Q1 2026 to adequately demonstrate scrolling, charting, and CSV export capabilities.

> **🟢 Live Demo:**( https://finance-dashboard-ten-delta-23.vercel.app/)
