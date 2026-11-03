import { createContext, ReactNode, useContext, useLayoutEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { useAuth } from '@clerk/clerk-expo';
import { env } from './env';

type TokenGetter = () => Promise<string | null>;
let tokenGetter: TokenGetter | null = null;

const client = createClient(env.supabaseUrl, env.supabaseAnonKey, {
  accessToken: async () => (tokenGetter ? await tokenGetter() : null),
});

type AppSupabase = typeof client;
const Ctx = createContext<AppSupabase>(client);

export function SupabaseProvider({ children }: { children: ReactNode }) {
  const { getToken } = useAuth();

  // Layout effects run before child useEffects, so the token getter is set
  // before any screen makes its first request.
  useLayoutEffect(() => {
    tokenGetter = () => getToken();
    return () => {
      tokenGetter = null;
    };
  }, [getToken]);

  return <Ctx.Provider value={client}>{children}</Ctx.Provider>;
}

export function useSupabase(): AppSupabase {
  return useContext(Ctx);
}