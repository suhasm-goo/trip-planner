import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./pages/Index.tsx";
import Index2 from "./pages/Index2.tsx";
import Index3 from "./pages/Index3.tsx";
import Index4 from "./pages/Index4.tsx";
import AuthV4 from "./pages/AuthV4.tsx";
import ProfileV4 from "./pages/ProfileV4.tsx";
import NotFound from "./pages/NotFound.tsx";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/v2" element={<Index2 />} />
          <Route path="/v3" element={<Index3 />} />
          <Route path="/v4" element={<Index4 />} />
          <Route path="/v4/auth" element={<AuthV4 />} />
          <Route path="/v4/profile" element={<ProfileV4 />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
