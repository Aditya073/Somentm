import { View, Linking, Button } from 'react-native';
import { SosButton } from '../../components/sos/SosButton';

export default function Home() {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 24 }}>
      <SosButton />
      <Button title="Call 112" onPress={() => Linking.openURL('tel:112')} />
    </View>
  );
}