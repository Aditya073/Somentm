// import { useEffect } from 'react';
// import { Redirect } from 'expo-router';
// import { useAuth } from '@clerk/expo';
// import { useSupabase } from '../lib/supabase';

// export default function Index() {
//   const { isSignedIn, isLoaded } = useAuth();
//   const supabase = useSupabase();
//   useEffect(() => {
//     if (isSignedIn) supabase.rpc('ensure_consumer');
//   }, [isSignedIn, supabase]); if (!isLoaded) return null;
//   return <Redirect href={isSignedIn ? '/home' : '/sign-in'} />;
// }

import { Redirect } from 'expo-router';
import { ScreenMessage } from '../components/ScreenMessage';
import { routeFor, useGate } from '../lib/gate';

export default function Index() {
  const { state, retry } = useGate();
  if (state === 'loading') return null;
  if (state === 'error') {
    return (
      <ScreenMessage
        title="Couldn't load your account"
        body="Check your connection and try again."
        actionLabel="Try again"
        onAction={retry}
      />
    );
  }
  return <Redirect href={routeFor(state)} />;
}