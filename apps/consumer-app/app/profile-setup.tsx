import { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUser } from '@clerk/expo';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '../components/ui/Button';
import { toUserMessage } from '../lib/errors';
import { Guard } from '../lib/gate';
import { pickPhoto, takePhoto, type Photo } from '../lib/photos';
import { useSignOut } from '../lib/signout';
import { useSupabase } from '../lib/supabase';
import { colors, font, radius, spacing } from '../lib/theme';

function ProfileForm() {
  const { user } = useUser();
  const insets = useSafeAreaInsets();
  const supabase = useSupabase();
  const queryClient = useQueryClient();
  const signOut = useSignOut();
  const [name, setName] = useState(user?.fullName ?? '');
  const [phone, setPhone] = useState(user?.primaryPhoneNumber?.phoneNumber ?? '');
  const [email, setEmail] = useState(user?.primaryEmailAddress?.emailAddress ?? '');
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function choose(fn: () => Promise<Photo | null>) {
    try {
      const p = await fn();
      if (p) setPhoto(p);
    } catch {
      setError("Couldn't load that photo. Try another.");
    }
  }

  async function submit() {
    setBusy(true);
    setError(null);
    const { error: rpcError } = await supabase.rpc('complete_consumer_profile', {
      p_full_name: name,
      p_phone: phone,
      p_email: email.trim() || null,
    });
    if (rpcError) {
      setError(toUserMessage(rpcError));
      setBusy(false);
      return;
    }
    if (photo && user) {
      try {
        await user.setProfileImage({ file: photo.dataUri });
      } catch {
        // The photo is optional, so a failed upload must not block the profile.
      }
    }
    // Refetching sets profile_completed_at in the cache; the Guard then redirects to /home.
    await queryClient.invalidateQueries({ queryKey: ['consumer'] });
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.lg }]}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.title}>Set up your profile</Text>

      <View style={styles.avatar}>
        {photo ? <Image source={{ uri: photo.uri }} style={styles.avatarImg} accessibilityLabel="Your photo" /> : null}
      </View>
      <View style={styles.row}>
        <View style={styles.flex}><Button label="Take photo" variant="secondary" onPress={() => choose(takePhoto)} /></View>
        <View style={styles.flex}><Button label="Choose photo" variant="secondary" onPress={() => choose(pickPhoto)} /></View>
      </View>

      <Text style={styles.label}>Full name</Text>
      <TextInput style={styles.input} value={name} onChangeText={setName} autoCapitalize="words" accessibilityLabel="Full name" />

      <Text style={styles.label}>Mobile number</Text>
      <TextInput style={styles.input} value={phone} onChangeText={setPhone} keyboardType="phone-pad" accessibilityLabel="Mobile number" />

      <Text style={styles.label}>Email (optional)</Text>
      <TextInput style={styles.input} value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" accessibilityLabel="Email" />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Button label="Continue" onPress={submit} loading={busy} disabled={name.trim().length < 2 || !phone.trim()} />
      <Button label="Sign out" variant="secondary" onPress={signOut} disabled={busy} />
    </ScrollView>
  );
}

export default function ProfileSetup() {
  return (
    <Guard expect="needs_profile">
      <ProfileForm />
    </Guard>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, gap: spacing.md },
  title: { color: colors.text, fontFamily: font.bold, fontSize: 24 },
  avatar: { width: 96, height: 96, borderRadius: radius.pill, backgroundColor: colors.surface, alignSelf: 'center', overflow: 'hidden' },
  avatarImg: { width: 96, height: 96 },
  row: { flexDirection: 'row', gap: spacing.sm },
  flex: { flex: 1 },
  label: { color: colors.textMuted, fontFamily: font.medium, fontSize: 13 },
  input: { backgroundColor: colors.surface, color: colors.text, fontFamily: font.regular, borderRadius: radius.md, padding: spacing.md },
  error: { color: colors.danger, fontFamily: font.regular },
});