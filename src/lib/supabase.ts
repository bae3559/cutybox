import { Storage } from '@apps-in-toss/framework';
import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: {
      getItem: (key: string) => Storage.getItem(key),
      setItem: (key: string, value: string) => Storage.setItem(key, value),
      removeItem: (key: string) => Storage.removeItem(key),
    },
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});