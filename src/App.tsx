import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CartProvider } from "@/context/CartContext";
import { BranchProvider } from "@/context/BranchContext";
import { OfflineBanner } from "@/components/common/OfflineBanner";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import VerifyEmailPage from "./pages/VerifyEmailPage";
import EmailVerifiedPage from "./pages/EmailVerifiedPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import DashboardPage from "./pages/DashboardPage";
import MenuViewPage from "./pages/MenuViewPage";
import PricingPage from "./pages/PricingPage";
import PaymentSuccessPage from "./pages/PaymentSuccessPage";
import PaymentFailurePage from "./pages/PaymentFailurePage";
import ContactPage from "./pages/ContactPage";
import AboutPage from "./pages/AboutPage";
import FeaturesPage from "./pages/FeaturesPage";
import PrivacyPage from "./pages/PrivacyPage";
import TermsPage from "./pages/TermsPage";
import RefundPolicyPage from "./pages/RefundPolicyPage";
import CancellationPolicyPage from "./pages/CancellationPolicyPage";
import NearbyRestaurantsPage from "./pages/NearbyRestaurantsPage";
import RestaurantProfilePage from "./pages/RestaurantProfilePage";
import CateringPage from "./pages/CateringPage";
import CateringEnquiryPage from "./pages/CateringEnquiryPage";
import PickupPage from "./pages/PickupPage";
import DeliveryPage from "./pages/DeliveryPage";
import CheckoutPage from "./pages/CheckoutPage";
import CustomerProfilePage from "./pages/CustomerProfilePage";
import CustomerLoginPage from "./pages/CustomerLoginPage";
import CustomerResetPasswordPage from "./pages/CustomerResetPasswordPage";
import UnsubscribePage from "./pages/UnsubscribePage";
import CustomerAccountPage from "./pages/CustomerAccountPage";
import DeliveryStaffPage from "./pages/DeliveryStaffPage";
import StaffHomePage from "./pages/StaffHomePage";
import KitchenPage from "./pages/KitchenPage";
import CustomerTrackingPage from "./pages/CustomerTrackingPage";
import DevFlowTesterPage from "./pages/DevFlowTesterPage";
import NotFound from "./pages/NotFound";
import RouteScrollReset from "./components/RouteScrollReset";

export const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <CartProvider>
        <BranchProvider>
          <BrowserRouter>
            <RouteScrollReset />
            <OfflineBanner />
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/features" element={<FeaturesPage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
              <Route path="/terms" element={<TermsPage />} />
              <Route path="/refund-policy" element={<RefundPolicyPage />} />
              <Route path="/cancellation-policy" element={<CancellationPolicyPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/verify-email" element={<VerifyEmailPage />} />
              <Route path="/email-verified" element={<EmailVerifiedPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/kitchen" element={<KitchenPage />} />
              <Route path="/track/:orderId" element={<CustomerTrackingPage />} />
              <Route path="/menu" element={<MenuViewPage />} />
              <Route path="/menu/:tableId" element={<MenuViewPage />} />
              <Route path="/nearby" element={<NearbyRestaurantsPage />} />
              <Route path="/restaurants/:restaurantId" element={<RestaurantProfilePage />} />
              <Route path="/catering/enquiry/:enquiryId" element={<CateringEnquiryPage />} />
              <Route path="/catering/:restaurantId" element={<CateringPage />} />
              <Route path="/pickup" element={<PickupPage />} />
              <Route path="/delivery" element={<DeliveryPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/profile" element={<CustomerProfilePage />} />
              <Route path="/account" element={<CustomerAccountPage />} />
              <Route path="/account/login" element={<CustomerLoginPage />} />
              <Route path="/account/reset-password" element={<CustomerResetPasswordPage />} />
              <Route path="/staff" element={<StaffHomePage />} />
              <Route path="/staff/deliveries" element={<DeliveryStaffPage />} />
              <Route path="/pricing" element={<PricingPage />} />
              <Route path="/payment-success" element={<PaymentSuccessPage />} />
              <Route path="/payment-failure" element={<PaymentFailurePage />} />
              <Route path="/dev/flow-tester" element={<DevFlowTesterPage />} />
              <Route path="/unsubscribe/:token" element={<UnsubscribePage />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </BranchProvider>
      </CartProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
