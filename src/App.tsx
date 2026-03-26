import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext';
import { LocationProvider } from './LocationContext';
import { UserRole, ROUTES } from './types';
import { Loader2 } from 'lucide-react';
import { Toaster } from 'sonner';

// Layouts
import MainLayout from './components/layout/MainLayout';
import DeliveryLayout from './components/layout/DeliveryLayout';

// Public/Auth
const LandingPage = lazy(() => import('./pages/public/LandingPage'));
const LoginPage = lazy(() => import('./pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage'));

// Customer Pages
const CustomerDashboard = lazy(() => import('./pages/customer/CustomerDashboard'));
const PharmacyDiscovery = lazy(() => import('./pages/customer/PharmacyDiscovery'));
const PharmacyDetail = lazy(() => import('./pages/customer/PharmacyDetail'));
const CartPage = lazy(() => import('./pages/customer/CartPage'));
const CheckoutPage = lazy(() => import('./pages/customer/CheckoutPage'));
const OrderHistory = lazy(() => import('./pages/customer/OrderHistory'));
const OrderDetails = lazy(() => import('./pages/customer/OrderDetails'));

// Seller Pages
const SellerDashboard = lazy(() => import('./pages/seller/SellerDashboard'));
const InventoryManagement = lazy(() => import('./pages/seller/InventoryManagement'));
const SellerOrders = lazy(() => import('./pages/seller/SellerOrders'));
const PharmacyProfile = lazy(() => import('./pages/seller/PharmacyProfile'));
const PrescriptionManagement = lazy(() => import('./pages/seller/PrescriptionManagement'));
const SellerCatalog = lazy(() => import('./pages/seller/SellerCatalog'));
const ReturnsReplacements = lazy(() => import('./pages/seller/ReturnsReplacements'));
const SellerPayouts = lazy(() => import('./pages/seller/SellerPayouts'));
const SellerAnalytics = lazy(() => import('./pages/seller/SellerAnalytics'));
const Compliance = lazy(() => import('./pages/seller/Compliance'));
const Support = lazy(() => import('./pages/seller/Support'));
const SellerNotifications = lazy(() => import('./pages/seller/SellerNotifications'));

// Admin Pages
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const UserManagement = lazy(() => import('./pages/admin/UserManagement'));
const SellerVerification = lazy(() => import('./pages/admin/SellerVerification'));
const MedicineMasterCatalog = lazy(() => import('./pages/admin/MedicineMasterCatalog'));
const SupplyChainAnalytics = lazy(() => import('./pages/admin/SupplyChainAnalytics'));
const LogisticsManagement = lazy(() => import('./pages/admin/LogisticsManagement'));
const ManufacturerManagement = lazy(() => import('./pages/admin/ManufacturerManagement'));
const ComplianceRisk = lazy(() => import('./pages/admin/ComplianceRisk'));
const SafetyControl = lazy(() => import('./pages/admin/SafetyControl'));
const Financials = lazy(() => import('./pages/admin/Financials'));
const AdvancedLogistics = lazy(() => import('./pages/admin/AdvancedLogistics'));
const PrescriptionVerification = lazy(() => import('./pages/admin/PrescriptionVerification'));

// Delivery Pages
const DeliveryDashboard = lazy(() => import('./pages/delivery/DeliveryDashboard'));
const AvailableOrders = lazy(() => import('./pages/delivery/AvailableOrders'));
const MyDeliveries = lazy(() => import('./pages/delivery/MyDeliveries'));
const Earnings = lazy(() => import('./pages/delivery/Earnings'));
const Wallet = lazy(() => import('./pages/delivery/Wallet'));
const DeliveryNotifications = lazy(() => import('./pages/delivery/DeliveryNotifications'));
const DeliveryProfile = lazy(() => import('./pages/delivery/DeliveryProfile'));
const DeliverySupport = lazy(() => import('./pages/delivery/DeliverySupport'));

const ProtectedRoute: React.FC<{ 
  children: React.ReactNode; 
  allowedRole: UserRole;
  redirectPath: string;
}> = ({ children, allowedRole, redirectPath }) => {
  const { user, profile, loading, isAuthReady } = useAuth();

  if (!isAuthReady || loading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-slate-50">
        <Loader2 className="w-10 h-10 text-emerald-600 animate-spin mb-4" />
        <p className="text-slate-500 font-medium">Verifying session...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to={redirectPath} replace />;
  }

  if (profile && profile.role !== allowedRole) {
    // Redirect to their respective dashboard if they try to access another role's area
    switch (profile.role) {
      case 'admin': return <Navigate to="/admin" replace />;
      case 'seller': return <Navigate to="/seller" replace />;
      case 'delivery': return <Navigate to="/delivery" replace />;
      case 'customer': return <Navigate to="/dashboard" replace />;
      default: return <Navigate to="/" replace />;
    }
  }

  return <>{children}</>;
};

const AppRoutes = () => {
  const { user, profile, isAuthReady } = useAuth();

  const getRootRedirect = () => {
    if (!isAuthReady) return null;
    if (!user) return <LandingPage />;
    if (!profile) return <LandingPage />;

    switch (profile.role) {
      case 'admin': return <Navigate to="/admin" replace />;
      case 'seller': return <Navigate to="/seller" replace />;
      case 'delivery': return <Navigate to="/delivery" replace />;
      case 'customer': return <Navigate to="/dashboard" replace />;
      default: return <LandingPage />;
    }
  };

  return (
    <Suspense fallback={
      <div className="flex flex-col items-center justify-center h-screen bg-slate-50">
        <Loader2 className="w-10 h-10 text-emerald-600 animate-spin mb-4" />
        <p className="text-slate-500 font-medium">Loading MedSmart...</p>
      </div>
    }>
      <Routes>
        <Route path="/" element={getRootRedirect()} />
        
        {/* Customer Auth */}
        <Route path="/login" element={<LoginPage role="customer" />} />
        <Route path="/register" element={<RegisterPage role="customer" />} />

        {/* Seller Auth */}
        <Route path="/seller/login" element={<LoginPage role="seller" />} />
        <Route path="/seller/register" element={<RegisterPage role="seller" />} />

        {/* Delivery Auth */}
        <Route path="/delivery/login" element={<LoginPage role="delivery" />} />
        <Route path="/delivery/register" element={<RegisterPage role="delivery" />} />

        {/* Admin Auth */}
        <Route path="/admin/login" element={<LoginPage role="admin" />} />

        {/* Customer Routes */}
        <Route path="/" element={<ProtectedRoute allowedRole="customer" redirectPath="/login"><MainLayout /></ProtectedRoute>}>
          <Route path="dashboard" element={<CustomerDashboard />} />
          <Route path="discover" element={<PharmacyDiscovery />} />
          <Route path="pharmacy/:id" element={<PharmacyDetail />} />
          <Route path="cart" element={<CartPage />} />
          <Route path="checkout" element={<CheckoutPage />} />
          <Route path="orders" element={<OrderHistory />} />
          <Route path="orders/:id" element={<OrderDetails />} />
        </Route>

        {/* Seller Routes */}
        <Route path="/seller" element={<ProtectedRoute allowedRole="seller" redirectPath="/seller/login"><MainLayout /></ProtectedRoute>}>
          <Route index element={<SellerDashboard />} />
          <Route path="inventory" element={<InventoryManagement />} />
          <Route path="orders" element={<SellerOrders />} />
          <Route path="profile" element={<PharmacyProfile />} />
          <Route path="prescriptions" element={<PrescriptionManagement />} />
          <Route path="catalog" element={<SellerCatalog />} />
          <Route path="returns" element={<ReturnsReplacements />} />
          <Route path="payouts" element={<SellerPayouts />} />
          <Route path="analytics" element={<SellerAnalytics />} />
          <Route path="compliance" element={<Compliance />} />
          <Route path="support" element={<Support />} />
          <Route path="notifications" element={<SellerNotifications />} />
        </Route>

        {/* Admin Routes */}
        <Route path="/admin" element={<ProtectedRoute allowedRole="admin" redirectPath="/admin/login"><MainLayout /></ProtectedRoute>}>
          <Route index element={<AdminDashboard />} />
          <Route path="users" element={<UserManagement />} />
          <Route path="verifications" element={<SellerVerification />} />
          <Route path="catalog" element={<MedicineMasterCatalog />} />
          <Route path="analytics" element={<SupplyChainAnalytics />} />
          <Route path="logistics" element={<LogisticsManagement />} />
          <Route path="manufacturers" element={<ManufacturerManagement />} />
          <Route path="compliance" element={<ComplianceRisk />} />
          <Route path="safety" element={<SafetyControl />} />
          <Route path="financials" element={<Financials />} />
          <Route path="advanced-logistics" element={<AdvancedLogistics />} />
          <Route path="prescriptions" element={<PrescriptionVerification />} />
        </Route>

        {/* Delivery Routes */}
        <Route path="/delivery" element={<ProtectedRoute allowedRole="delivery" redirectPath="/delivery/login"><DeliveryLayout /></ProtectedRoute>}>
          <Route index element={<DeliveryDashboard />} />
          <Route path="available" element={<AvailableOrders />} />
          <Route path="my-deliveries" element={<MyDeliveries />} />
          <Route path="earnings" element={<Earnings />} />
          <Route path="wallet" element={<Wallet />} />
          <Route path="notifications" element={<DeliveryNotifications />} />
          <Route path="profile" element={<DeliveryProfile />} />
          <Route path="support" element={<DeliverySupport />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <LocationProvider>
        <Router>
          <Toaster position="top-right" richColors />
          <AppRoutes />
        </Router>
      </LocationProvider>
    </AuthProvider>
  );
}
