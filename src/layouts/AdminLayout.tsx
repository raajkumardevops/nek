import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAdminAuth } from '@/features/admin/auth/AdminAuthContext';

interface AdminNavItem {
  to: string;
  label: string;
}

const adminNavLinks: AdminNavItem[] = [
  { to: '/admin/dashboard', label: 'Dashboard' },
  { to: '/admin/products', label: 'Products' },
  { to: '/admin/categories', label: 'Collections' },
  { to: '/admin/enquiries', label: 'Enquiries' },
  { to: '/admin/studio-enquiries', label: 'Custom Bouquets' },
  { to: '/admin/orders', label: 'Orders' },
  { to: '/admin/content', label: 'Website Content' },
  { to: '/admin/settings', label: 'Settings' },
];

const ROUTE_TITLES: Record<string, string> = {
  '/admin/dashboard': 'Dashboard Overview',
  '/admin/products': 'Products Management',
  '/admin/categories': 'Collections Management',
  '/admin/enquiries': 'Enquiries Management',
  '/admin/studio-enquiries': 'Custom Bouquet Enquiries',
  '/admin/content': 'Website Content',
  '/admin/settings': 'Settings',
  '/admin/quotations': 'Quotations',
  '/admin/orders': 'Orders',
};

export function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { session, signOut } = useAdminAuth();

  const currentTitle = ROUTE_TITLES[location.pathname] ?? 'Admin Workspace';

  const handleLogout = async () => {
    setSidebarOpen(false);
    await signOut();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="flex min-h-screen bg-ivory-cream/40 text-charcoal">
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-charcoal/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Admin Sidebar */}
      <aside
        aria-label="Admin sidebar"
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-border-subtle bg-surface transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-border-subtle px-5">
          <Link
            to="/admin/dashboard"
            className="font-heading text-xl font-semibold tracking-tight text-charcoal"
          >
            NEK Admin
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-md px-2 py-1 text-xs font-medium text-muted hover:bg-ivory-cream lg:hidden"
          >
            Close
          </button>
        </div>

        <nav aria-label="Admin navigation" className="flex-1 space-y-1 p-3">
          {adminNavLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex min-h-10 items-center rounded-lg px-3 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-charcoal text-ivory-cream'
                    : 'text-muted hover:bg-ivory-cream hover:text-charcoal'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="space-y-2 border-t border-border-subtle p-4 text-xs">
          <Link
            to="/"
            className="block font-medium text-muted hover:text-charcoal"
          >
            &larr; View Public Storefront
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full rounded-lg border border-border-subtle px-3 py-2 text-left font-medium text-charcoal transition-colors hover:bg-dusty-rose/50"
          >
            Logout
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Admin Header */}
        <header className="flex min-h-16 flex-wrap items-center justify-between gap-3 border-b border-border-subtle bg-surface px-4 py-2 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin sidebar"
              className="inline-flex min-h-10 items-center justify-center rounded-lg border border-border-subtle px-3 text-sm font-medium text-charcoal lg:hidden"
            >
              Menu
            </button>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-warm-taupe">
                NEK Admin &gt; {currentTitle}
              </p>
              <h1 className="font-body text-base font-semibold text-charcoal sm:text-lg">
                {currentTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {session?.user?.email && (
              <span className="hidden text-xs text-muted sm:inline">
                {session.user.email}
              </span>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="text-sm font-medium text-muted hover:text-charcoal"
            >
              Logout
            </button>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
