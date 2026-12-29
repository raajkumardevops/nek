import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { useAdminAuth } from '@/features/admin/auth/AdminAuthContext';

interface LoginLocationState {
  from?: string;
}

export function AdminLoginPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { session, isAdmin, isLoading, authError, signIn } = useAdminAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const state = location.state as LoginLocationState | null;
  const redirectTarget = state?.from && state.from !== '/admin/login'
    ? state.from
    : '/admin/dashboard';

  if (!isLoading && session && isAdmin) {
    return <Navigate to={redirectTarget} replace />;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim() || !password) {
      setFormError('Please enter both email and password.');
      return;
    }

    setSubmitting(true);
    setFormError(null);

    const result = await signIn(email, password);
    setSubmitting(false);

    if (result.ok) {
      navigate(redirectTarget, { replace: true });
    } else {
      setFormError(result.error ?? 'Unable to sign in.');
    }
  };

  const displayError = formError ?? authError;

  return (
    <div className="flex min-h-screen items-center justify-center bg-ivory-cream px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-border-subtle bg-surface p-6 sm:p-8 shadow-(--shadow-soft)">
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-warm-taupe">
          NEK Operations
        </p>
        <h1 className="mt-2 font-heading text-3xl font-medium text-charcoal">
          Admin Sign In
        </h1>
        <p className="mt-2 text-sm text-muted">
          Sign in with your authorised NEK administrator account.
        </p>

        {displayError && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800"
          >
            {displayError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="block text-xs font-medium text-charcoal"
            >
              Email Address
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@example.com"
              className="mt-1.5 w-full rounded-lg border border-border-subtle bg-ivory-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-warm-taupe focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-medium text-charcoal"
            >
              Password
            </label>
            <div className="relative mt-1.5">
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-lg border border-border-subtle bg-ivory-cream px-3.5 py-2.5 pr-16 text-sm text-charcoal focus:border-warm-taupe focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute inset-y-0 right-2 flex items-center px-2 text-xs font-medium text-muted hover:text-charcoal"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            disabled={submitting || isLoading}
            className="w-full"
          >
            {submitting ? 'Signing in...' : 'Sign In'}
          </Button>
        </form>

        <div className="mt-6 border-t border-border-subtle pt-5 text-sm">
          <Link to="/" className="font-medium text-muted hover:text-charcoal">
            &larr; Back to Public Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
