import type { ReactNode } from 'react';
import { MotionConfig } from 'motion/react';

interface MotionProviderProps {
  children: ReactNode;
}

/**
 * Configures Motion for React globally.
 * Automatically respects the user's `prefers-reduced-motion` OS setting.
 */
export function MotionProvider({ children }: MotionProviderProps) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
