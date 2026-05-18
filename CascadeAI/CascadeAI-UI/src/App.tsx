import { Outlet } from "react-router-dom";
import { AppHeader } from "@/components/layout/app-header";
import { PageContainer } from "@/components/layout/page-container";
import { Toaster } from "@/components/ui/sonner";

export default function App() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10"
      >
        <div className="absolute -top-24 right-0 h-120 w-120 rounded-full bg-primary/4 blur-3xl" />
        <div className="absolute -bottom-32 -left-24 h-100 w-100 rounded-full bg-primary/3 blur-3xl" />
      </div>
      <AppHeader />
      <PageContainer>
        <Outlet />
      </PageContainer>
      <Toaster />
    </div>
  );
}
