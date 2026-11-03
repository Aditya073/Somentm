import { useEffect } from 'react';
import { Redirect } from 'expo-router';
import { useAuth } from '@clerk/clerk-expo';
import { useSupabase } from '../lib/supabase';

export default function Index() {
  const { isSignedIn, isLoaded } = useAuth();
  const supabase = useSupabase();
  useEffect(() => {
    if (isSignedIn) supabase.rpc('ensure_consumer');
  }, [isSignedIn, supabase]); if (!isLoaded) return null;
  return <Redirect href={isSignedIn ? '/home' : '/sign-in'} />;
}