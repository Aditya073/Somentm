import { SupabaseClient } from '@supabase/supabase-js';
import * as Location from 'expo-location';

export async function triggerSos(
  supabase: SupabaseClient, clientId: string, level: 1 | 2 | 3,
): Promise<string> {
  const perm = await Location.requestForegroundPermissionsAsync();
  let lat: number | null = null, lng: number | null = null;
  if (perm.granted) {
    const p = await Location.getCurrentPositionAsync({});
    lat = p.coords.latitude; lng = p.coords.longitude;
  }
  const { data, error } = await supabase.rpc('consumer_trigger_sos', {
    p_client_id: clientId, p_level: level, p_lat: lat, p_lng: lng,
  });
  if (error) throw error;
  return data as string;
}