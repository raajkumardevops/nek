import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAdminAuth } from '@/features/admin/auth/AdminAuthContext';

/**
 * Protects all `/admin/*` routes using real Supabase Auth session +
 * `public.profiles.role === 'admin'` verification.
 */
export function AdminRouteGuard() {
  const location = useLocation();
  const { session, isAdmin, isLoading } = useAdminAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ivory-cream text-charcoal">
        <p className="text-sm text-muted">Verifying admin session...</p>
      </div>
    );
  }

  if (!session || !isAdmin) {
    return (
      <Navigate
        to="/admin/login"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  return <Outlet />;
}
