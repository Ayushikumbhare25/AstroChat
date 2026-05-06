import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./pages/Index.tsx";
import Chat from "./pages/StartChat.tsx";
import Signup from "./pages/Signup.tsx";
import Astrologers from "./pages/Astrologers.tsx";
import AstrologerChat from "./pages/AstrologerChat.tsx";
import NotFound from "./pages/NotFound.tsx";
import Login from "./pages/Login.tsx";
import Profile from "./pages/ProfilePage.tsx";
import AstrologerDashboard from "./pages/AstrologerDashboard.tsx";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/login" element={<Login />} />
          <Route path="/astrologer" element={<Astrologers />} />
          <Route path="/chat/:id" element={<AstrologerChat />} />
          <Route
            path="/astrologer-dashboard"
            element={<AstrologerDashboard />}
          />
          <Route path="/complete-profile" element={<Profile />} />
          <Route path="/chat/:id" element={<AstrologerChat />} />

          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
