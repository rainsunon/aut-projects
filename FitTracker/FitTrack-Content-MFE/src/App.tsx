import './index.css'
import { ActivityPage } from './pages/Activities/ActivityPage';
import { NutritionPage } from './pages/Nutrition/NutritionPage';
import { FitoAIPage } from './pages/FitoAI/FitoAIPage';
import { BrowserRouter, MemoryRouter, Route, Routes } from 'react-router';
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/utils/queryClient";
import { DashboardPage } from './pages/Dashboard/ActivityPage';

interface AppProps {
  currentPath?: string;
}

const AppRoutes = ({ userId }: { userId?: number }) => (
  <Routes>
    <Route path="/activities" element={<ActivityPage userId={userId} />} />
    <Route path="/dashboard" element={<DashboardPage userId={userId} />} />
    <Route path="/nutrition" element={<NutritionPage userId={userId} />} />
    <Route path="/analytics" element={<div className="text-white">Analytics Page</div>} />
    <Route path="/goals" element={<div className="text-white">Goals Page</div>} />
    <Route path="/profile" element={<div className="text-white">Profile Page</div>} />
    <Route path="/fitoai" element={<FitoAIPage userId={userId} />} />
  </Routes>
);

const App = ({ currentPath, userId }: AppProps & { userId?: number }) => {
    return (
      <QueryClientProvider client={queryClient}>
        {currentPath ? (
          <MemoryRouter initialEntries={[currentPath]}>
            <AppRoutes userId={userId} />
          </MemoryRouter>
        ) : (
          <BrowserRouter>
            <AppRoutes userId={0} />
          </BrowserRouter>
        )}
      </QueryClientProvider>
    );
};

export default App;
