import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';

interface AdminAuthContextValue {
  session: Session | null;
  isAdmin: boolean;
  isLoading: boolean;
  authError: string | null;
  signIn: (
    email: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string }>;
  signOut: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthContextValue | undefined>(
  undefined
);

function mapAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('invalid login credentials')) {
    return 'Invalid email or password. Please try again.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Your email address has not been confirmed yet.';
  }
  if (lower.includes('fetch') || lower.includes('network')) {
    return 'Network error while connecting to authentication service.';
  }
  return message;
}

async function verifyAdminProfile(
  userId: string
): Promise<{ isAdmin: boolean; error?: string }> {
  if (!supabase) {
    return { isAdmin: false, error: 'Supabase client is not configured.' };
  }

  const { data, error } = await supabase
    .from('profiles')
    .select('id, role')
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    return {
      isAdmin: false,
      error: 'Unable to verify admin permissions. Please try again.',
    };
  }

  if (!data || data.id !== userId) {
    return {
      isAdmin: false,
      error: 'Account profile was not found.',
    };
  }

  if (data.role !== 'admin') {
    return {
      isAdmin: false,
      error: 'Access denied. This account does not have admin privileges.',
    };
  }

  return { isAdmin: true };
}

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const syncSession = useCallback(async (nextSession: Session | null) => {
    if (!nextSession?.user) {
      setSession(null);
      setIsAdmin(false);
      setIsLoading(false);
      return;
    }

    const verification = await verifyAdminProfile(nextSession.user.id);
    if (!verification.isAdmin) {
      await supabase?.auth.signOut();
      setSession(null);
      setIsAdmin(false);
      setAuthError(verification.error ?? 'Access denied.');
      setIsLoading(false);
      return;
    }

    setSession(nextSession);
    setIsAdmin(true);
    setAuthError(null);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (!supabase) {
      setIsLoading(false);
      setAuthError('Supabase is not configured.');
      return;
    }

    let active = true;

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          setAuthError(mapAuthError(error.message));
          setIsLoading(false);
          return;
        }
        void syncSession(data.session);
      })
      .catch(() => {
        if (!active) return;
        setAuthError('Failed to check authentication session.');
        setIsLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      void syncSession(nextSession);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [syncSession]);

  const signIn = useCallback(
    async (
      email: string,
      password: string
    ): Promise<{ ok: boolean; error?: string }> => {
      if (!supabase) {
        return { ok: false, error: 'Supabase is not configured.' };
      }

      setAuthError(null);
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        const friendly = mapAuthError(error.message);
        setAuthError(friendly);
        return { ok: false, error: friendly };
      }

      if (!data.session?.user) {
        const msg = 'No active session returned.';
        setAuthError(msg);
        return { ok: false, error: msg };
      }

      const verification = await verifyAdminProfile(data.session.user.id);
      if (!verification.isAdmin) {
        await supabase.auth.signOut();
        setSession(null);
        setIsAdmin(false);
        const msg = verification.error ?? 'Access denied.';
        setAuthError(msg);
        return { ok: false, error: msg };
      }

      setSession(data.session);
      setIsAdmin(true);
      setAuthError(null);
      return { ok: true };
    },
    []
  );

  const signOut = useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setSession(null);
    setIsAdmin(false);
    setAuthError(null);
  }, []);

  return (
    <AdminAuthContext.Provider
      value={{
        session,
        isAdmin,
        isLoading,
        authError,
        signIn,
        signOut,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth(): AdminAuthContextValue {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error('useAdminAuth must be used within AdminAuthProvider');
  }
  return ctx;
}
