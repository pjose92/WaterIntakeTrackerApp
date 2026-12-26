import { createClient } from '@supabase/supabase-js';
import { supabaseUrl, publicAnonKey } from './info';

// Singleton Supabase client to prevent multiple GoTrueClient instances
export const supabase = createClient(
  `${supabaseUrl}`,
  publicAnonKey
);
