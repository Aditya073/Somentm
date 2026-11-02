import { Slot } from 'expo-router';
import { ClerkProvider, ClerkLoaded } from '@clerk/clerk-expo';
import { tokenCache } from '@clerk/clerk-expo/token-cache';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SupabaseProvider } from '../lib/supabase';
import { env } from '../lib/env';

const queryClient = new QueryClient();

export default function RootLayout() {
  return (
    <ClerkProvider publishableKey={env.clerkKey} tokenCache={tokenCache}>
      <ClerkLoaded>
        <SupabaseProvider>
          <QueryClientProvider client={queryClient}>
            <Slot />
          </QueryClientProvider>
        </SupabaseProvider>
      </ClerkLoaded>
    </ClerkProvider>
  );
}