import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { UiProvider } from "./components/site/UiContext";
import { RcAuthProvider } from "./components/rc-admin/RcAuthContext";

import Layout from "./components/site/Layout";
import Home from "./pages/site/Home";
import About from "./pages/site/About";
import ServicesPage from "./pages/site/ServicesPage";
import ServiceDetailPage from "./pages/site/ServiceDetailPage";
import GalleryPage from "./pages/site/GalleryPage";
import OrderPage from "./pages/site/OrderPage";
import ContactPage from "./pages/site/ContactPage";
import PricingPage from "./pages/site/PricingPage";
import NotFound from "./pages/site/NotFound";

import RcAdminLayout from "./components/rc-admin/RcAdminLayout";
import RcAdminLoginPage from "./pages/rc-admin/Login";
import RcAdminDashboard from "./pages/rc-admin/Dashboard";
import RcAdminOrders from "./pages/rc-admin/Orders";
import RcAdminQuotations from "./pages/rc-admin/Quotations";
import RcAdminServices from "./pages/rc-admin/Services";
import RcAdminGallery from "./pages/rc-admin/Gallery";
import RcAdminReviews from "./pages/rc-admin/Reviews";
import RcAdminPages from "./pages/rc-admin/Pages";
import RcAdminSettings from "./pages/rc-admin/Settings";
import RcAdminUsers from "./pages/rc-admin/Users";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <UiProvider>
      <RcAuthProvider>
        <TooltipProvider>
          <Sonner position="top-center" richColors />
          <BrowserRouter>
            <Routes>
              <Route element={<Layout />}>
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<About />} />
                <Route path="/services" element={<ServicesPage />} />
                <Route path="/services/:slug" element={<ServiceDetailPage />} />
                <Route path="/gallery" element={<GalleryPage />} />
                <Route path="/order" element={<OrderPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/pricing" element={<PricingPage />} />
                <Route path="*" element={<NotFound />} />
              </Route>

              <Route path="/admin" element={<Navigate to="/rc-admin" replace />} />
              <Route path="/admin/*" element={<Navigate to="/rc-admin" replace />} />
              <Route path="/rc-admin/login" element={<RcAdminLoginPage />} />
              <Route path="/rc-admin" element={<RcAdminLayout />}>
                <Route index element={<RcAdminDashboard />} />
                <Route path="orders" element={<RcAdminOrders />} />
                <Route path="quotations" element={<RcAdminQuotations />} />
                <Route path="services" element={<RcAdminServices />} />
                <Route path="gallery" element={<RcAdminGallery />} />
                <Route path="reviews" element={<RcAdminReviews />} />
                <Route path="pages" element={<RcAdminPages />} />
                <Route path="settings" element={<RcAdminSettings />} />
                <Route path="users" element={<RcAdminUsers />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </RcAuthProvider>
    </UiProvider>
  </QueryClientProvider>
);

export default App;
