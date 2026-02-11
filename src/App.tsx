import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import ResetPassword from "./pages/ResetPassword";
import Vehicle from "./pages/Vehicle";
import Settings from "./pages/Settings";
import POIs from "./pages/POIs";
import DrivingLog from "./pages/DrivingLog";
import Freight from "./pages/Freight";
import Community from "./pages/Community";
import RestMode from "./pages/RestMode";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/vehicle" element={<Vehicle />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/pois" element={<POIs />} />
              <Route path="/driving-log" element={<DrivingLog />} />
              <Route path="/freight" element={<Freight />} />
              <Route path="/community" element={<Community />} />
              <Route path="/rest-mode" element={<RestMode />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
