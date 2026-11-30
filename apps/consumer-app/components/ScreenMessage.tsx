import { StyleSheet, Text, View } from 'react-native';
import { colors, font, spacing } from '../lib/theme';
import { Button } from './ui/Button';

type Props = { title: string; body: string; actionLabel: string; onAction: () => void };

export function ScreenMessage({ title, body, actionLabel, onAction }: Props) {
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.body}>{body}</Text>
      <Button label={actionLabel} onPress={onAction} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, justifyContent: 'center', padding: spacing.lg, gap: spacing.md },
  title: { color: colors.text, fontFamily: font.bold, fontSize: 22 },
  body: { color: colors.textMuted, fontFamily: font.regular, fontSize: 15 },
});