import { useClerk } from '@clerk/expo';
import { useQueryClient } from '@tanstack/react-query';
import { unregisterPush } from './push';
import { useSupabase } from './supabase';

export function useSignOut() {
  const { signOut } = useClerk();
  const supabase = useSupabase();
  const queryClient = useQueryClient();
  return async () => {
    await unregisterPush(supabase); // must run while the session is still valid
    await signOut();
    queryClient.clear();
  };
}