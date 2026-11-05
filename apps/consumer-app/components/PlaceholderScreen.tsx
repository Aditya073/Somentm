import { StyleSheet, Text, View } from 'react-native';
import { colors, font } from '../lib/theme';

export function PlaceholderScreen({ title }: { title: string }) {
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.sub}>Coming soon</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' },
  title: { color: colors.text, fontFamily: font.bold, fontSize: 24 },
  sub: { color: colors.textMuted, fontFamily: font.regular, marginTop: 8 },
});