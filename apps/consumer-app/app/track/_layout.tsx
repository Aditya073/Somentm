import { Slot } from 'expo-router';
import { Guard } from '../../lib/gate';

export default function TrackLayout() {
  return (
    <Guard expect="ready">
      <Slot />
    </Guard>
  );
}