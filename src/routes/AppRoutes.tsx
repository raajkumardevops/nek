import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { PublicRoutes } from './PublicRoutes';

const AdminRoutes = lazy(() =>
  import('./AdminRoutes').then((m) => ({ default: m.AdminRoutes }))
);

export function AppRoutes() {
  return (
    <Routes>
      <Route
        path="/admin/*"
        element={
          <Suspense
            fallback={
              <div className="flex min-h-screen items-center justify-center bg-ivory-cream text-sm text-muted">
                Loading Admin Workspace...
              </div>
            }
          >
            <AdminRoutes />
          </Suspense>
        }
      />
      <Route path="/*" element={<PublicRoutes />} />
    </Routes>
  );
}
