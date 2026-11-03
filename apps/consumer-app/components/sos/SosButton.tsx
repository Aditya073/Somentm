import { useRef, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text } from 'react-native';
import { useRouter } from 'expo-router';
import * as Crypto from 'expo-crypto';
import { useSupabase } from '../../lib/supabase';
import { triggerSos } from '../../lib/sos';
import { toUserMessage } from '../../lib/errors';
import { colors, radius, spacing } from '../../lib/theme';

type Props = { level?: 1 | 2 | 3 };

export function SosButton({ level = 2 }: Props) {
  const supabase = useSupabase();
  const router = useRouter();
  const clientId = useRef(Crypto.randomUUID());
  const [busy, setBusy] = useState(false);

  async function onPress() {
    setBusy(true);
    try {
      const id = await triggerSos(supabase, clientId.current, level);
      clientId.current = Crypto.randomUUID();
      router.push(`/track/${id}`);
    } catch (e: unknown) {
      Alert.alert('SOS failed', toUserMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Send SOS"
      accessibilityState={{ busy, disabled: busy }}
      onPress={onPress}
      disabled={busy}
      style={styles.button}
    >
      <Text style={styles.label}>{busy ? 'Sending…' : 'SOS'}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: colors.danger,
    padding: spacing.xl,
    borderRadius: radius.pill,
  },
  label: { color: colors.onDanger, fontSize: 28, fontWeight: '700' },
});