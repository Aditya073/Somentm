# Roadmap

## M0: Setup
Demo: `pnpm install`, `pnpm typecheck`, `pnpm --filter @somentm/consumer-app lint`
and `pnpm consumer` all succeed; the app opens on a real Android phone.

## M1: Sign-in
Demo: open app, sign in with email code, land on /home; close and reopen the app and stay signed in.

## M2: Backend
Demo: `pnpm db:test` passes; `ensure_consumer` and `consumer_trigger_sos` work;
a second consumer cannot read the first consumer's rows.

## M3: SOS
Demo: press SOS on the phone; a row appears in `sos_tickets`; pressing again with the same client id creates no duplicate.

## M4: Tracking
Demo: change the ticket status in the Supabase dashboard; the phone screen updates live.

## M5: Push notifications
Demo: insert a row in `notifications`; a push arrives on the phone.

## M6: Payments
Demo: Razorpay test payment unlocks SOS for a subscribed consumer.

## M7: Polish and offline
Demo: airplane mode shows the offline banner and Call 112 stays reachable.

## M8: Release
Demo: EAS build installs on a clean device and passes M1 to M7.