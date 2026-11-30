import { StyleSheet, Text, View } from 'react-native';
import { Button } from '../../components/ui/Button';
import { GlassCard } from '../../components/ui/GlassCard';
import { useGate } from '../../lib/gate';
import { useSignOut } from '../../lib/signout';
import { colors, font, spacing } from '../../lib/theme';

export default function Account() {
  const { consumer } = useGate();
  const signOut = useSignOut();
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Account</Text>
      <GlassCard>
        <Text style={styles.name}>{consumer?.full_name}</Text>
        <Text style={styles.meta}>{consumer?.phone}</Text>
        {consumer?.email ? <Text style={styles.meta}>{consumer.email}</Text> : null}
      </GlassCard>
      <Button label="Sign out" variant="secondary" onPress={signOut} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, padding: spacing.lg, paddingTop: spacing.xl, gap: spacing.md },
  title: { color: colors.text, fontFamily: font.bold, fontSize: 24 },
  name: { color: colors.text, fontFamily: font.semibold, fontSize: 18 },
  meta: { color: colors.textMuted, fontFamily: font.regular, marginTop: spacing.xs },
});