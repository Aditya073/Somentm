// // import { Slot } from 'expo-router';
// // import { Guard } from '../lib/gate';
// // import { ClerkProvider } from '@clerk/expo';
// // import { tokenCache } from '@clerk/expo/token-cache';

// // export default function TrackLayout() {
// //   return (
// //   <ClerkProvider
// //       publishableKey={process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY!}
// //       tokenCache={tokenCache} children={undefined}  >
// //     {/* your existing QueryClientProvider and Stack/Slot, unchanged */}
// //   </ClerkProvider>
// // );
// // }
// import { useEffect } from 'react';
// import { Slot } from 'expo-router';
// import * as SplashScreen from 'expo-splash-screen';
// import { ClerkProvider, ClerkLoaded } from '@clerk/expo';
// import { tokenCache } from '@clerk/expo/token-cache';
// import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
// import { useFonts, Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter';
// import { SupabaseProvider } from '../lib/supabase';
// import { env } from '../lib/env';

// SplashScreen.preventAutoHideAsync();
// const queryClient = new QueryClient();

// export default function RootLayout() {
//   const [loaded, error] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold });

//   useEffect(() => {
//     if (loaded || error) SplashScreen.hideAsync();
//   }, [loaded, error]);

//   if (!loaded && !error) return null;

//   return (
//     <ClerkProvider publishableKey={env.clerkKey} tokenCache={tokenCache}>
//       <ClerkLoaded>
//         <SupabaseProvider>
//           <QueryClientProvider client={queryClient}>
//             <Slot />
//           </QueryClientProvider>
//         </SupabaseProvider>
//       </ClerkLoaded>
//     </ClerkProvider>
//   );
// }
import { useEffect } from 'react';
import { Slot, SplashScreen } from 'expo-router';
import { ClerkProvider } from '@clerk/expo';
import { tokenCache } from '@clerk/expo/token-cache';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  useFonts,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';
import { SupabaseProvider } from '../lib/supabase';

SplashScreen.preventAutoHideAsync();
const queryClient = new QueryClient();

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded) SplashScreen.hideAsync();
  }, [fontsLoaded]);

  if (!fontsLoaded) return null;

  return (
    <ClerkProvider
      publishableKey={process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY!}
      tokenCache={tokenCache}
    >
      <SupabaseProvider>
        <QueryClientProvider client={queryClient}>
          <Slot />
        </QueryClientProvider>
      </SupabaseProvider>
    </ClerkProvider>
  );
}