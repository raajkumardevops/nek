import type { ReactNode } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { MotionProvider } from './MotionProvider';

interface AppProvidersProps {
  children: ReactNode;
}

/**
 * Root application providers.
 * Additional providers (e.g., Supabase Auth context) can be composed here in Phase 02+.
 */
export function AppProviders({ children }: AppProvidersProps) {
  return (
    <BrowserRouter>
      <MotionProvider>{children}</MotionProvider>
    </BrowserRouter>
  );
}
