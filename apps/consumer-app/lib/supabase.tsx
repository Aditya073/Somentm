import { createContext, ReactNode, useContext, useMemo, useRef } from 'react';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { useAuth } from '@clerk/clerk-expo';
import { env } from './env';

const Ctx = createContext<SupabaseClient | null>(null);

export function SupabaseProvider({ children }: { children: ReactNode }) {
  const { getToken } = useAuth();
  const ref = useRef(getToken);
  ref.current = getToken;
  const client = useMemo(
    () => createClient(env.supabaseUrl, env.supabaseAnonKey, {
      accessToken: async () => (await ref.current()) ?? null,
    }), []);
  return <Ctx.Provider value={client}>{children}</Ctx.Provider>;
}

export function useSupabase() {
  const c = useContext(Ctx);
  if (!c) throw new Error('SupabaseProvider missing');
  return c;
}