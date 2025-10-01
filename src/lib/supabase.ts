import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables. Please check your .env file.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database table names
export const TABLES = {
  RAFFLE_NUMBERS: 'raffle_numbers',
  PENDING_PURCHASES: 'pending_purchases',
  RAFFLE_CONFIG: 'raffle_config',
  DRAW_RESULTS: 'draw_results',
} as const;