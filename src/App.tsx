import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { ToastProvider } from "@/components/Toast";

import Landing from "./pages/Landing";
import Auth from "./pages/Auth";
import Marketplace from "./pages/Marketplace";
import ListingDetail from "./pages/ListingDetail";
import SellerOverview from "./pages/seller/SellerOverview";
import CreateListing from "./pages/seller/CreateListing";
import SellerListings from "./pages/seller/SellerListings";
import ChatCenter from "./pages/ChatCenter";
import DealPipeline from "./pages/DealPipeline";
import Analytics from "./pages/Analytics";
import Sustainability from "./pages/seller/Sustainability";
import BuyerOverview from "./pages/buyer/BuyerOverview";
import BuyerOrders from "./pages/buyer/BuyerOrders";
import BuyerRequests from "./pages/buyer/BuyerRequests";
import SellerRequests from "./pages/seller/SellerRequests";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <ToastProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/marketplace" element={<Marketplace />} />
              <Route path="/listing/:id" element={<ListingDetail />} />
              {/* Seller */}
              <Route path="/dashboard/seller" element={<SellerOverview />} />
              <Route path="/dashboard/seller/create" element={<CreateListing />} />
              <Route path="/dashboard/seller/listings" element={<SellerListings />} />
              <Route path="/dashboard/seller/chat" element={<ChatCenter />} />
              <Route path="/dashboard/seller/deals" element={<DealPipeline />} />
              <Route path="/dashboard/seller/analytics" element={<Analytics />} />
              <Route path="/dashboard/seller/sustainability" element={<Sustainability />} />
              <Route path="/dashboard/seller/requests" element={<SellerRequests />} />
              {/* Buyer */}
              <Route path="/dashboard/buyer" element={<BuyerOverview />} />
              <Route path="/dashboard/buyer/orders" element={<BuyerOrders />} />
              <Route path="/dashboard/buyer/chat" element={<ChatCenter />} />
              <Route path="/dashboard/buyer/analytics" element={<Analytics />} />
              <Route path="/dashboard/buyer/requests" element={<BuyerRequests />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </ToastProvider>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
