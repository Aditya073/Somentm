import { StyleSheet, Text, View } from 'react-native';
import { colors, font, radius, spacing } from '../../lib/theme';

type Tone = 'neutral' | 'success' | 'warning' | 'danger' | 'info';
const tint: Record<Tone, string> = {
  neutral: colors.textMuted,
  success: colors.success,
  warning: colors.warning,
  danger: colors.danger,
  info: colors.info,
};

export function Badge({ label, tone = 'neutral' }: { label: string; tone?: Tone }) {
  return (
    <View accessible accessibilityLabel={label} style={[styles.badge, { borderColor: tint[tone] }]}>
      <Text style={[styles.text, { color: tint[tone] }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { alignSelf: 'flex-start', borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs },
  text: { fontFamily: font.medium, fontSize: 12 },
});