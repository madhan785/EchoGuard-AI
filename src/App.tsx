import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { AppLayout } from "@/components/AppLayout";
import Login from "./pages/Login";
import Index from "./pages/Index";
import RealTimeDetection from "./pages/RealTimeDetection";
import AnalysisResults from "./pages/AnalysisResults";
import SpeakerVerification from "./pages/SpeakerVerification";
import ForensicAnalysis from "./pages/ForensicAnalysis";
import ContinuousMonitoring from "./pages/ContinuousMonitoring";
import HistoryLogs from "./pages/HistoryLogs";
import SettingsPage from "./pages/Settings";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

function ProtectedRoutes() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;

  return (
    <AppLayout>
      <Routes>
        <Route path="/" element={<Index />} />
        <Route path="/real-time" element={<RealTimeDetection />} />
        <Route path="/results" element={<AnalysisResults />} />
        <Route path="/verification" element={<SpeakerVerification />} />
        <Route path="/forensic" element={<ForensicAnalysis />} />
        <Route path="/monitoring" element={<ContinuousMonitoring />} />
        <Route path="/history" element={<HistoryLogs />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </AppLayout>
  );
}

function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
      <Route path="/*" element={<ProtectedRoutes />} />
    </Routes>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
