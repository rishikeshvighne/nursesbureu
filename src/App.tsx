import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "next-themes";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { NotificationProvider } from "@/contexts/NotificationContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import OnboardingGate from "@/components/OnboardingGate";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import OnboardingAgency from "./pages/OnboardingAgency";
import OnboardingNurse from "./pages/OnboardingNurse";
import Dashboard from "./pages/Dashboard";
import AgencyVetting from "./pages/AgencyVetting";
import HelpDesk from "./pages/HelpDesk";
import UserManagement from "./pages/UserManagement";
import AIManagement from "./pages/AIManagement";
import SettingsPage from "./pages/SettingsPage";
import FamilyDashboard from "./pages/FamilyDashboard";
import CareRequestWizard from "./pages/CareRequestWizard";
import MyRequests from "./pages/MyRequests";
import CareTeamView from "./pages/CareTeamView";
import BillingPayments from "./pages/BillingPayments";
import RatingsReviews from "./pages/RatingsReviews";
import AgencyDashboard from "./pages/AgencyDashboard";
import StaffRoster from "./pages/StaffRoster";
import AvailabilityCalendar from "./pages/AvailabilityCalendar";
import EarningsPayouts from "./pages/EarningsPayouts";
import FulfillmentQueue from "./pages/FulfillmentQueue";
import AgencyConfiguration from "./pages/AgencyConfiguration";
import CreateSupportTicket from "./pages/CreateSupportTicket";
import NurseDashboard from "./pages/NurseDashboard";
import NurseProfile from "./pages/NurseProfile";
import NurseShifts from "./pages/NurseShifts";
import NurseCredentials from "./pages/NurseCredentials";
import NurseCheckIn from "./pages/NurseCheckIn";
import AdminCareRequests from "./pages/AdminCareRequests";
import AdminFinance from "./pages/AdminFinance";
import BookingDetail from "./pages/BookingDetail";
import NotFound from "./pages/NotFound";
import SEOManager from "./components/SEOManager";
import LandingPage from "./pages/LandingPage";
import OAuthConsent from "./pages/OAuthConsent";

const queryClient = new QueryClient();

const App = () => (
  <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <SEOManager />
          <AuthProvider>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />

              {/* Onboarding routes */}
              <Route path="/onboarding/agency" element={<ProtectedRoute allowedRoles={["b2b_manager"]}><OnboardingAgency /></ProtectedRoute>} />
              <Route path="/onboarding/nurse" element={<ProtectedRoute allowedRoles={["nurse"]}><OnboardingNurse /></ProtectedRoute>} />

              {/* Admin routes */}
              <Route path="/admin" element={<ProtectedRoute allowedRoles={["admin"]}><Dashboard /></ProtectedRoute>} />
              <Route path="/admin/agencies" element={<ProtectedRoute allowedRoles={["admin"]}><AgencyVetting /></ProtectedRoute>} />
              <Route path="/admin/requests" element={<ProtectedRoute allowedRoles={["admin"]}><AdminCareRequests /></ProtectedRoute>} />
              <Route path="/admin/help-desk" element={<ProtectedRoute allowedRoles={["admin"]}><HelpDesk /></ProtectedRoute>} />
              <Route path="/admin/finance" element={<ProtectedRoute allowedRoles={["admin"]}><AdminFinance /></ProtectedRoute>} />
              <Route path="/admin/users" element={<ProtectedRoute allowedRoles={["admin"]}><UserManagement /></ProtectedRoute>} />
              <Route path="/admin/ai-management" element={<ProtectedRoute allowedRoles={["admin"]}><AIManagement /></ProtectedRoute>} />
              <Route path="/admin/settings" element={<ProtectedRoute allowedRoles={["admin"]}><SettingsPage /></ProtectedRoute>} />

              {/* B2C Family routes */}
              <Route path="/family" element={<ProtectedRoute allowedRoles={["b2c_family"]}><NotificationProvider><FamilyDashboard /></NotificationProvider></ProtectedRoute>} />
              <Route path="/family/new-request" element={<ProtectedRoute allowedRoles={["b2c_family"]}><NotificationProvider><CareRequestWizard /></NotificationProvider></ProtectedRoute>} />
              <Route path="/family/my-requests" element={<ProtectedRoute allowedRoles={["b2c_family"]}><NotificationProvider><MyRequests /></NotificationProvider></ProtectedRoute>} />
              <Route path="/family/care-team" element={<ProtectedRoute allowedRoles={["b2c_family"]}><NotificationProvider><CareTeamView /></NotificationProvider></ProtectedRoute>} />
              <Route path="/family/billing" element={<ProtectedRoute allowedRoles={["b2c_family"]}><NotificationProvider><BillingPayments /></NotificationProvider></ProtectedRoute>} />
              <Route path="/family/ratings" element={<ProtectedRoute allowedRoles={["b2c_family"]}><NotificationProvider><RatingsReviews /></NotificationProvider></ProtectedRoute>} />
              <Route path="/family/support" element={<ProtectedRoute allowedRoles={["b2c_family"]}><NotificationProvider><CreateSupportTicket /></NotificationProvider></ProtectedRoute>} />
              <Route path="/family/bookings/:id" element={<ProtectedRoute allowedRoles={["b2c_family"]}><NotificationProvider><BookingDetail /></NotificationProvider></ProtectedRoute>} />

              {/* B2B Agency routes — wrapped with OnboardingGate */}
              <Route path="/agency" element={<ProtectedRoute allowedRoles={["b2b_manager"]}><OnboardingGate><AgencyDashboard /></OnboardingGate></ProtectedRoute>} />
              <Route path="/agency/staff" element={<ProtectedRoute allowedRoles={["b2b_manager"]}><OnboardingGate><StaffRoster /></OnboardingGate></ProtectedRoute>} />
              <Route path="/agency/calendar" element={<ProtectedRoute allowedRoles={["b2b_manager"]}><OnboardingGate><AvailabilityCalendar /></OnboardingGate></ProtectedRoute>} />
              <Route path="/agency/earnings" element={<ProtectedRoute allowedRoles={["b2b_manager"]}><OnboardingGate><EarningsPayouts /></OnboardingGate></ProtectedRoute>} />
              <Route path="/agency/queue" element={<ProtectedRoute allowedRoles={["b2b_manager"]}><OnboardingGate><FulfillmentQueue /></OnboardingGate></ProtectedRoute>} />
              <Route path="/agency/config" element={<ProtectedRoute allowedRoles={["b2b_manager"]}><OnboardingGate><AgencyConfiguration /></OnboardingGate></ProtectedRoute>} />
              <Route path="/agency/support" element={<ProtectedRoute allowedRoles={["b2b_manager"]}><OnboardingGate><CreateSupportTicket /></OnboardingGate></ProtectedRoute>} />

              {/* Nurse/Caregiver routes — wrapped with OnboardingGate */}
              <Route path="/nurse" element={<ProtectedRoute allowedRoles={["nurse"]}><OnboardingGate><NurseDashboard /></OnboardingGate></ProtectedRoute>} />
              <Route path="/nurse/profile" element={<ProtectedRoute allowedRoles={["nurse"]}><OnboardingGate><NurseProfile /></OnboardingGate></ProtectedRoute>} />
              <Route path="/nurse/shifts" element={<ProtectedRoute allowedRoles={["nurse"]}><OnboardingGate><NurseShifts /></OnboardingGate></ProtectedRoute>} />
              <Route path="/nurse/credentials" element={<ProtectedRoute allowedRoles={["nurse"]}><OnboardingGate><NurseCredentials /></OnboardingGate></ProtectedRoute>} />
              <Route path="/nurse/check-in" element={<ProtectedRoute allowedRoles={["nurse"]}><OnboardingGate><NurseCheckIn /></OnboardingGate></ProtectedRoute>} />

              {/* OAuth consent for agent integrations (MCP) */}
              <Route path="/.lovable/oauth/consent" element={<OAuthConsent />} />

              {/* Public landing */}
              <Route path="/" element={<LandingPage />} />

              <Route path="*" element={<NotFound />} />
            </Routes>
          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </ThemeProvider>
);

export default App;
