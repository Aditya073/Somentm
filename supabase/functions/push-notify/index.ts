import { createClient } from 'jsr:@supabase/supabase-js@2';

Deno.serve(async (req) => {
  const { record } = await req.json();
  const admin = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );
  const { data: tokens } = await admin
    .from('push_tokens').select('token')
    .eq('consumer_id', record.recipient_consumer_id);
  if (!tokens?.length) return new Response('no tokens');
  await fetch('https://exp.host/--/api/v2/push/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(tokens.map((t) => ({
      to: t.token, title: record.title, body: record.body,
    }))),
  });
  return new Response('ok');
});