import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { AppProvider } from "@/context/AppContext";
import Auth from "./pages/Auth";
import RoleSelection from "./pages/RoleSelection";
import Home from "./pages/student/Home";
import MealDetail from "./pages/student/MealDetail";
import OrderConfirmation from "./pages/student/OrderConfirmation";
import Orders from "./pages/Orders";
import OrderDetail from "./pages/student/OrderDetail";
import Profile from "./pages/Profile";
import CookDashboard from "./pages/cook/CookDashboard";
import CookMenu from "./pages/cook/CookMenu";
import MealForm from "./pages/cook/Mealform";
import CookOrders from "./pages/cook/CookOrders";
import DriverDashboard from "./pages/driver/DriverDashboard";
import DriverDeliveries from "./pages/driver/DriverDeliveries";
import DriverSchedule from "./pages/driver/DriverSchedule";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminHubs from "./pages/admin/AdminHubs";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminSettings from "./pages/admin/AdminSettings";
import AdminReviews from "./pages/admin/AdminReviews";
import AdminAuditLogs from "./pages/admin/AdminAuditLogs";
import AdminAnalytics from "./pages/admin/AdminAnalytics";
import AdminApprovals from "./pages/admin/AdminApprovals";
import Checkout from "./pages/Checkout";

import StudentOnboarding from "./pages/onboarding/StudentOnboarding";
import CookOnboarding from "./pages/onboarding/CookOnboarding";
import DriverOnboarding from "./pages/onboarding/DriverOnboarding";
import ResetPassword from "./pages/ResetPassword";
import NotFound from "./pages/NotFound";
import { Loader2 } from "lucide-react";

const queryClient = new QueryClient();

function LoadingScreen() {
  return (
    <div className="min-h-screen bg-gradient-hero flex items-center justify-center">
      <div className="text-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-4" />
        <p className="text-muted-foreground">Loading...</p>
      </div>
    </div>
  );
}

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading, needsOnboarding, activeRole, needsRoleSelection } = useAuth();

  if (isLoading) return <LoadingScreen />;
  if (!isAuthenticated) return <Navigate to="/auth" replace />;

  // New users without a role must pick one first
  if (needsRoleSelection && window.location.pathname !== '/role-select') {
    return <Navigate to="/role-select" replace />;
  }

  // If onboarding isn't done, redirect to the right onboarding page
  // But allow access to /profile always
  if (needsOnboarding && activeRole) {
    const onboardingPath = activeRole === 'student' ? '/onboarding/student'
      : activeRole === 'cook' ? '/onboarding/cook'
      : activeRole === 'driver' ? '/onboarding/driver'
      : null;
    const allowedPaths = ['/onboarding/student', '/onboarding/cook', '/onboarding/driver', '/profile'];
    if (onboardingPath && !allowedPaths.includes(window.location.pathname)) {
      return <Navigate to={onboardingPath} replace />;
    }
  }

  return <>{children}</>;
}

function RequireRole({ role, children }: { role: string; children: React.ReactNode }) {
  const { isAuthenticated, isLoading, activeRole, needsRoleSelection } = useAuth();

  if (isLoading) return <LoadingScreen />;
  if (!isAuthenticated) return <Navigate to="/auth" replace />;
  if (needsRoleSelection) return <Navigate to="/role-select" replace />;
  if (activeRole !== role) return <Navigate to={getRoleDashboardPath(activeRole)} replace />;

  return <>{children}</>;
}

function getRoleDashboardPath(role: string | null): string {
  switch (role) {
    case 'student': return '/';
    case 'cook': return '/cook';
    case 'driver': return '/driver';
    case 'admin': return '/admin';
    default: return '/role-select';
  }
}

function AppRoutes() {
  const { isAuthenticated, isLoading, needsRoleSelection, activeRole } = useAuth();

  if (isLoading) return <LoadingScreen />;

  return (
    <Routes>
      {/* Public */}
      <Route
        path="/auth"
        element={
          isAuthenticated
            ? <Navigate to={activeRole ? getRoleDashboardPath(activeRole) : '/role-select'} replace />
            : <Auth />
        }
      />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* Role Selection — shown on every login */}
      <Route
        path="/role-select"
        element={<RequireAuth><RoleSelection /></RequireAuth>}
      />

      {/* Onboarding Routes */}
      <Route path="/onboarding/student" element={<RequireAuth><StudentOnboarding /></RequireAuth>} />
      <Route path="/onboarding/cook" element={<RequireAuth><CookOnboarding /></RequireAuth>} />
      <Route path="/onboarding/driver" element={<RequireAuth><DriverOnboarding /></RequireAuth>} />

      {/* Student Routes */}
      <Route path="/" element={<RequireAuth><Home /></RequireAuth>} />
      <Route path="/meal/:id" element={<RequireAuth><MealDetail /></RequireAuth>} />
      <Route path="/checkout" element={<RequireRole role="student"><Checkout /></RequireRole>} />
      <Route path="/order-confirmation" element={<RequireRole role="student"><OrderConfirmation /></RequireRole>} />
      <Route path="/orders" element={<RequireRole role="student"><Orders /></RequireRole>} />
      <Route path="/order/:id" element={<RequireRole role="student"><OrderDetail /></RequireRole>} />
      

      {/* Profile (all roles) */}
      <Route path="/profile" element={<RequireAuth><Profile /></RequireAuth>} />

      {/* Cook Routes */}
      <Route path="/cook" element={<RequireRole role="cook"><CookDashboard /></RequireRole>} />
      <Route path="/cook/menu" element={<RequireRole role="cook"><CookMenu /></RequireRole>} />
      <Route path="/cook/menu/new" element={<RequireRole role="cook"><MealForm /></RequireRole>} />
      <Route path="/cook/menu/:id" element={<RequireRole role="cook"><MealForm /></RequireRole>} />
      <Route path="/cook/orders" element={<RequireRole role="cook"><CookOrders /></RequireRole>} />

      {/* Driver Routes */}
      <Route path="/driver" element={<RequireRole role="driver"><DriverDashboard /></RequireRole>} />
      <Route path="/driver/deliveries" element={<RequireRole role="driver"><DriverDeliveries /></RequireRole>} />
      <Route path="/driver/schedule" element={<RequireRole role="driver"><DriverSchedule /></RequireRole>} />

      {/* Admin Routes */}
      <Route path="/admin" element={<RequireRole role="admin"><AdminDashboard /></RequireRole>} />
      <Route path="/admin/users" element={<RequireRole role="admin"><AdminUsers /></RequireRole>} />
      <Route path="/admin/hubs" element={<RequireRole role="admin"><AdminHubs /></RequireRole>} />
      <Route path="/admin/orders" element={<RequireRole role="admin"><AdminOrders /></RequireRole>} />
      <Route path="/admin/settings" element={<RequireRole role="admin"><AdminSettings /></RequireRole>} />
      <Route path="/admin/reviews" element={<RequireRole role="admin"><AdminReviews /></RequireRole>} />
      <Route path="/admin/audit" element={<RequireRole role="admin"><AdminAuditLogs /></RequireRole>} />
      <Route path="/admin/analytics" element={<RequireRole role="admin"><AdminAnalytics /></RequireRole>} />
      <Route path="/admin/approvals" element={<RequireRole role="admin"><AdminApprovals /></RequireRole>} />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <AppProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </AppProvider>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
