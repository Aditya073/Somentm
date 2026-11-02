export const env = {
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL!,
  supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!,
  clerkKey: process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY!,
  dispatchPhone: process.env.EXPO_PUBLIC_DISPATCH_PHONE ?? '',
};