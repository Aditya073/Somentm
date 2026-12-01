import type { ReactNode } from 'react';
import { Redirect, type Href } from 'expo-router';
import { useAuth, useSession } from '@clerk/expo';
import { useQuery } from '@tanstack/react-query';
import { useSupabase } from './supabase';

export type Consumer = {
  id: string;
  full_name: string | null;
  phone: string | null;
  email: string | null;
  profile_completed_at: string | null;
};

export type GateState = 'loading' | 'signed_out' | 'role_conflict' | 'needs_profile' | 'ready' | 'error';

export function useConsumer() {
  const { userId } = useAuth({ treatPendingAsSignedOut: false });
  const { session } = useSession();
  const supabase = useSupabase();
  return useQuery({
    queryKey: ['consumer', userId],
    enabled: session?.status === 'active' && !!userId,
    retry: false,
    queryFn: async (): Promise<Consumer> => {
      const ensured = await supabase.rpc('ensure_consumer');
      if (ensured.error) { console.warn('ensure_consumer failed', JSON.stringify(ensured.error)); throw ensured.error; }
      const { data, error } = await supabase
        .from('consumers')
        .select('id, full_name, phone, email, profile_completed_at')
        .single();
      if (error) { console.warn('consumers select failed', JSON.stringify(error)); throw error; }
      return data as Consumer;
    },
  });
}

export function useGate(): { state: GateState; consumer?: Consumer; retry: () => void } {
  const { isLoaded, session } = useSession();
  const query = useConsumer();
  const retry = () => void query.refetch();

  if (!isLoaded) return { state: 'loading', retry };
  // Only an ACTIVE session counts: a pending one (unfinished Clerk task) keeps AuthView on screen.
  if (session?.status !== 'active') return { state: 'signed_out', retry };
  if (query.isPending) return { state: 'loading', retry };
  if (query.isError) {
    const code = (query.error as { details?: string } | null)?.details;
    return { state: code === 'ROLE_CONFLICT' ? 'role_conflict' : 'error', retry };
  }
  return { state: query.data.profile_completed_at ? 'ready' : 'needs_profile', consumer: query.data, retry };
}

export function routeFor(state: GateState): Href {
  switch (state) {
    case 'signed_out': return '/sign-in';
    case 'role_conflict': return '/blocked';
    case 'needs_profile': return '/profile-setup';
    case 'ready': return '/home';
    default: return '/';
  }
}

export function Guard({ expect, children }: { expect: GateState; children: ReactNode }) {
  const { state } = useGate();
  if (state === expect) return <>{children}</>;
  if (state === 'loading') return null;
  return <Redirect href={routeFor(state)} />;
}