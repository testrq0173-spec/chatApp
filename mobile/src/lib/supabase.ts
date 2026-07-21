import { createClient } from '@supabase/supabase-js';
import { secureStorageAdapter } from './secureStorage';

const rawUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const rawKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

const isSupabaseConfigured = Boolean(rawUrl && rawKey && !rawUrl.includes('xyzcompany'));

const SUPABASE_URL = isSupabaseConfigured ? rawUrl! : 'https://demo-pulse-chat.supabase.co';
const SUPABASE_ANON_KEY = isSupabaseConfigured ? rawKey! : 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRlbW8tcHVsc2UtY2hhdCIsInJvbGUiOiJhbm9uIiwiaWF0IjoxNjcyNTExOTk5LCJleHAiOjE5ODgwODc5OTl9.demo_key_pulse_chat';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: secureStorageAdapter,
    autoRefreshToken: isSupabaseConfigured,
    persistSession: isSupabaseConfigured,
    detectSessionInUrl: false,
  },
});
