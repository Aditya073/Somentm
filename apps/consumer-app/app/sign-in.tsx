// import { useState } from 'react';
// import { Button, StyleSheet, Text, TextInput, View } from 'react-native';
// import { useRouter } from 'expo-router';
// import { useSignIn } from '@clerk/expo';
// import { colors, radius, spacing } from '../lib/theme';

// export default function SignIn() {
//   const { signIn, setActive, isLoaded } = useSignIn();
//   const router = useRouter();
//   const [email, setEmail] = useState('');
//   const [code, setCode] = useState('');
//   const [step, setStep] = useState<'email' | 'code'>('email');
//   const [busy, setBusy] = useState(false);
//   const [error, setError] = useState<string | null>(null);

//   async function sendCode() {
//     if (!isLoaded) return;
//     setBusy(true);
//     setError(null);
//     try {
//       const attempt = await signIn.create({ identifier: email.trim() });
//       const factor = attempt.supportedFirstFactors?.find((f) => f.strategy === 'email_code');
//       if (!factor || !('emailAddressId' in factor)) throw new Error('email code not enabled');
//       await signIn.prepareFirstFactor({ strategy: 'email_code', emailAddressId: factor.emailAddressId });
//       setStep('code');
//     } catch {
//       setError("We couldn't send a code. Check the email and try again.");
//     } finally {
//       setBusy(false);
//     }
//   }

//   async function verify() {
//     if (!isLoaded) return;
//     setBusy(true);
//     setError(null);
//     try {
//       const res = await signIn.attemptFirstFactor({ strategy: 'email_code', code: code.trim() });
//       if (res.status === 'complete') {
//         await setActive({ session: res.createdSessionId });
//         router.replace('/');
//       } else {
//         setError('That code did not work. Try again.');
//       }
//     } catch (e) {
//       const code = (e as { errors?: { code?: string; message?: string }[] })?.errors?.[0];
//       setError(code ? `${code.code}: ${code.message}` : String(e));
//     } finally {
//       setBusy(false);
//     }
//   }

//   return (
//     <View style={styles.screen}>
//       <Text style={styles.title}>Sign in</Text>
//       {step === 'email' ? (
//         <>
//           <TextInput
//             style={styles.input}
//             value={email}
//             onChangeText={setEmail}
//             placeholder="Email"
//             placeholderTextColor={colors.textMuted}
//             autoCapitalize="none"
//             keyboardType="email-address"
//             accessibilityLabel="Email"
//           />
//           <Button title={busy ? 'Sending…' : 'Send code'} onPress={sendCode} disabled={busy || !email} />
//         </>
//       ) : (
//         <>
//           <TextInput
//             style={styles.input}
//             value={code}
//             onChangeText={setCode}
//             placeholder="6-digit code"
//             placeholderTextColor={colors.textMuted}
//             keyboardType="number-pad"
//             accessibilityLabel="Verification code"
//           />
//           <Button title={busy ? 'Checking…' : 'Verify'} onPress={verify} disabled={busy || !code} />
//         </>
//       )}
//       {error ? <Text style={styles.error}>{error}</Text> : null}
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   screen: { flex: 1, backgroundColor: colors.bg, justifyContent: 'center', padding: spacing.lg, gap: spacing.md },
//   title: { color: colors.text, fontSize: 28, fontWeight: '700' },
//   input: { backgroundColor: colors.surface, color: colors.text, borderRadius: radius.md, padding: spacing.md },
//   error: { color: colors.danger },
// });

import { AuthView } from '@clerk/expo/native-components';
import { Guard } from '../lib/gate';

export default function SignInScreen() {
  return (
    <Guard expect="signed_out">
      <AuthView isDismissible={false} />
    </Guard>
  );
}