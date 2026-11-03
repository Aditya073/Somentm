import { useEffect } from 'react';
import { Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useSupabase } from '../../lib/supabase';

export default function Track() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const supabase = useSupabase();
  const qc = useQueryClient();

  const { data } = useQuery({
    queryKey: ['sos', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('sos_tickets').select('*').eq('id', id).single();
      if (error) throw error;
      return data;
    },
  });

  useEffect(() => {
    const ch = supabase.channel(`sos-${id}`)
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'sos_tickets', filter: `id=eq.${id}` },
        () => qc.invalidateQueries({ queryKey: ['sos', id] }))
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [id, supabase, qc]);

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontSize: 22 }}>Status: {data?.status ?? 'loading…'}</Text>
    </View>
  );
}