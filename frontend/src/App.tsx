import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { ScenarioProvider } from "@/contexts/ScenarioContext";
import Index from "./pages/Index";
import Decisions from "./pages/Decisions";
import Explainability from "./pages/Explainability";
import Override from "./pages/Override";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <ScenarioProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route element={<AppLayout />}>
              <Route path="/" element={<Index />} />
              <Route path="/decisions" element={<Decisions />} />
              <Route path="/explainability" element={<Explainability />} />
              <Route path="/override" element={<Override />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </ScenarioProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
