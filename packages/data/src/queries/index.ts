import type { SupabaseClient } from '@supabase/supabase-js';

export async function consumerTriggerSos(
  supabase: SupabaseClient,
  args: { clientId: string; level: 1 | 2 | 3; lat: number | null; lng: number | null },
): Promise<string> {
  const { data, error } = await supabase.rpc('consumer_trigger_sos', {
    p_client_id: args.clientId, p_level: args.level, p_lat: args.lat, p_lng: args.lng,
  });
  if (error) throw error;
  return data as string;
}