import { createBrowserRouter } from "react-router-dom";
import App from "./App";
import DashboardPage from "./pages/dashboard-page";
import RunDetailPage from "./pages/run-detail-page";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: "runs/:id", element: <RunDetailPage /> },
    ],
  },
]);
