import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/lib/auth";
import { CartProvider } from "@/lib/cart";
import { useVisitTracker } from "@/lib/visit-tracker";

// Layouts
import { AppLayout } from "@/components/layout/AppLayout";
import { AdminLayout } from "@/components/layout/AdminLayout";

// Pages
import Home from "@/pages/home";
import ProductDetail from "@/pages/product-detail";
import Cart from "@/pages/cart";
import Checkout from "@/pages/checkout";
import Login from "@/pages/login";
import Register from "@/pages/register";
import Account from "@/pages/account";
import OrderDetail from "@/pages/order-detail";
import OrderConfirmation from "@/pages/order-confirmation";
import Privacy from "@/pages/privacy";
import Terms from "@/pages/terms";
import AdminLogin from "@/pages/admin-login";
import NotFound from "@/pages/not-found";

// Admin Pages
import AdminDashboard from "@/pages/admin/dashboard";
import AdminProducts from "@/pages/admin/products";
import AdminOrders from "@/pages/admin/orders";
import AdminAnalytics from "@/pages/admin/analytics";
import AdminSettings from "@/pages/admin/settings";
import AdminProfile from "@/pages/admin/profile";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

function ProtectedRoute({ component: Component, ...rest }: any) {
  const { user, isLoading } = useAuth();
  const [location, setLocation] = useLocation();

  if (isLoading) return null;
  if (!user) {
    setLocation(`/login?returnTo=${encodeURIComponent(location)}`);
    return null;
  }

  return <Component {...rest} />;
}

function AdminRoute({ component: Component, ...rest }: any) {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  if (isLoading) return null;
  if (!user || user.role !== "admin") {
    setLocation("/admin/login");
    return null;
  }

  return <Component {...rest} />;
}

function VisitTracker() {
  useVisitTracker();
  return null;
}

function AppRoutes() {
  return (
    <>
      <VisitTracker />
      <Switch>
        {/* Auth */}
        <Route path="/login" component={Login} />
        <Route path="/register" component={Register} />
        <Route path="/admin/login" component={AdminLogin} />

        {/* Admin */}
        <Route path="/admin">
          <AdminLayout>
            <Switch>
              <Route path="/admin" component={() => <AdminRoute component={AdminDashboard} />} />
            </Switch>
          </AdminLayout>
        </Route>
        <Route path="/admin/products">
          <AdminLayout>
            <Switch>
              <Route path="/admin/products" component={() => <AdminRoute component={AdminProducts} />} />
            </Switch>
          </AdminLayout>
        </Route>
        <Route path="/admin/orders">
          <AdminLayout>
            <Switch>
              <Route path="/admin/orders" component={() => <AdminRoute component={AdminOrders} />} />
            </Switch>
          </AdminLayout>
        </Route>
        <Route path="/admin/analytics">
          <AdminLayout>
            <Switch>
              <Route path="/admin/analytics" component={() => <AdminRoute component={AdminAnalytics} />} />
            </Switch>
          </AdminLayout>
        </Route>
        <Route path="/admin/settings">
          <AdminLayout>
            <Switch>
              <Route path="/admin/settings" component={() => <AdminRoute component={AdminSettings} />} />
            </Switch>
          </AdminLayout>
        </Route>
        <Route path="/admin/profile">
          <AdminLayout>
            <Switch>
              <Route path="/admin/profile" component={() => <AdminRoute component={AdminProfile} />} />
            </Switch>
          </AdminLayout>
        </Route>

        {/* Customer */}
        <Route>
          <AppLayout>
            <Switch>
              <Route path="/" component={Home} />
              <Route path="/products/:id" component={ProductDetail} />
              <Route path="/cart" component={Cart} />
              <Route path="/privacy" component={Privacy} />
              <Route path="/terms" component={Terms} />
              <Route path="/checkout" component={() => <ProtectedRoute component={Checkout} />} />
              <Route path="/account" component={() => <ProtectedRoute component={Account} />} />
              <Route path="/orders/:id" component={() => <ProtectedRoute component={OrderDetail} />} />
              <Route path="/order-confirmation/:id" component={() => <ProtectedRoute component={OrderConfirmation} />} />
              <Route component={NotFound} />
            </Switch>
          </AppLayout>
        </Route>
      </Switch>
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <CartProvider>
          <TooltipProvider>
            <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
              <AppRoutes />
            </WouterRouter>
            <Toaster position="bottom-right" />
          </TooltipProvider>
        </CartProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
