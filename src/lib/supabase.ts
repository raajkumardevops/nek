import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabasePublishableKey = import.meta.env
  .VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;

const hasValidConfig =
  Boolean(supabaseUrl) &&
  Boolean(supabasePublishableKey) &&
  !supabaseUrl?.includes('your-project-id') &&
  !supabasePublishableKey?.includes('your-supabase-publishable-key');

/**
 * Indicates whether valid Supabase environment variables are configured.
 */
export const isSupabaseConfigured = hasValidConfig;

/**
 * Shared Supabase client instance (null when environment variables are missing).
 */
export const supabase: SupabaseClient | null = hasValidConfig
  ? createClient(supabaseUrl!, supabasePublishableKey!)
  : null;

export interface SupabaseConnectionResult {
  connected: boolean;
  message: string;
}

/**
 * Safe, read-only connection check using Supabase Auth `getSession()`.
 * Does not require database tables and does not expose secrets.
 */
export async function testSupabaseConnection(): Promise<SupabaseConnectionResult> {
  if (!supabase) {
    return {
      connected: false,
      message: 'Supabase environment variables are not configured.',
    };
  }

  try {
    const { error } = await supabase.auth.getSession();
    if (error) {
      return {
        connected: false,
        message: error.message,
      };
    }
    return {
      connected: true,
      message: 'Supabase client connected successfully.',
    };
  } catch (err) {
    return {
      connected: false,
      message:
        err instanceof Error
          ? err.message
          : 'Unknown error while connecting to Supabase.',
    };
  }
}
