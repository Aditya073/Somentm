import { Redirect } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { GlassCard } from '../../components/ui/GlassCard';
import { colors, font, spacing } from '../../lib/theme';

export default function Preview() {
  if (!__DEV__) return <Redirect href="/" />;
  const noop = () => {};
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.h}>Buttons</Text>
      <Button label="Primary" onPress={noop} />
      <Button label="Secondary" variant="secondary" onPress={noop} />
      <Button label="Disabled" onPress={noop} disabled />
      <Button label="Loading" onPress={noop} loading />
      <Text style={styles.h}>Badges</Text>
      <View style={styles.row}>
        <Badge label="Neutral" />
        <Badge label="Active" tone="success" />
        <Badge label="Pending" tone="warning" />
        <Badge label="Failed" tone="danger" />
        <Badge label="Info" tone="info" />
      </View>
      <Text style={styles.h}>GlassCard</Text>
      <GlassCard><Text style={styles.body}>Glass card content</Text></GlassCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.md, gap: spacing.sm },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  h: { color: colors.textMuted, fontFamily: font.medium, marginTop: spacing.md },
  body: { color: colors.text, fontFamily: font.regular },
});