import { Slot } from 'expo-router';
import { Guard } from '../lib/gate';
import { ClerkProvider } from '@clerk/expo';
import { tokenCache } from '@clerk/expo/token-cache';

export default function TrackLayout() {
  return (
  <ClerkProvider
      publishableKey={process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY!}
      tokenCache={tokenCache} children={undefined}  >
    {/* your existing QueryClientProvider and Stack/Slot, unchanged */}
  </ClerkProvider>
);
}