import { useRef, useState } from 'react';
import { Pressable, Text, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import * as Crypto from 'expo-crypto';
import { useSupabase } from '../../lib/supabase';
import { triggerSos } from '../../lib/sos';

export function SosButton({ level = 2 as 1 | 2 | 3 }) {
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
    } catch (e: any) {
      Alert.alert('SOS failed', e.message ?? 'Try again or call 112');
    } finally { setBusy(false); }
  }

  return (
    <Pressable onPress={onPress} disabled={busy}
      style={{ backgroundColor: '#dc2626', padding: 32, borderRadius: 999 }}>
      <Text style={{ color: '#fff', fontSize: 28, fontWeight: '700' }}>
        {busy ? 'Sending…' : 'SOS'}
      </Text>
    </Pressable>
  );
}