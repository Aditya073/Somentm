import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { SupabaseClient } from '@supabase/supabase-js';

export async function registerPush(supabase: SupabaseClient) {
  if (!Device.isDevice) return;
  const { status } = await Notifications.requestPermissionsAsync();
  if (status !== 'granted') return;
  const projectId = Constants.expoConfig?.extra?.eas?.projectId;
  const { data } = await Notifications.getExpoPushTokenAsync({ projectId });
  await supabase.rpc('save_push_token', { p_token: data });
}

async function getDevicePushToken(): Promise<string | null> {
  if (!Device.isDevice) return null;
  const { status } = await Notifications.getPermissionsAsync();
  if (status !== 'granted') return null;
  const projectId = Constants.expoConfig?.extra?.eas?.projectId;
  const { data } = await Notifications.getExpoPushTokenAsync({ projectId });
  return data;
}

export async function unregisterPush(supabase: SupabaseClient) {
  try {
    const token = await getDevicePushToken();
    if (token) await supabase.rpc('clear_push_token', { p_token: token });
  } catch {
    // Best effort: signing out must never be blocked by push cleanup.
  }
}