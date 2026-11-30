import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { makeDb, asUser, expectAppError } from './harness.mjs';

let db;
before(async () => {
  db = await makeDb();
  await db.exec(`create table public.drivers (clerk_user_id text primary key);
                 insert into public.drivers values ('user_fleet');`);
});

test('a user in a fleet role table gets ROLE_CONFLICT and no consumer row', async () => {
  await expectAppError(asUser(db, 'user_fleet', (d) => d.query('select public.ensure_consumer()')), 'ROLE_CONFLICT');
  const n = await db.query(`select count(*)::int as n from public.consumers where clerk_user_id = 'user_fleet'`);
  assert.equal(n.rows[0].n, 0);
});

test('a normal user is not blocked while other role tables do not exist', async () => {
  const r = await asUser(db, 'user_plain', (d) => d.query('select public.ensure_consumer() as id'));
  assert.ok(r.rows[0].id);
});

test('complete_consumer_profile saves an optional email', async () => {
  await asUser(db, 'user_mail', async (d) => {
    await d.query('select public.ensure_consumer()');
    await d.query(`select public.complete_consumer_profile('Asha Rao', '9876543210', ' asha@example.com ')`);
  });
  const r = await db.query(`select email, profile_completed_at from public.consumers where clerk_user_id = 'user_mail'`);
  assert.equal(r.rows[0].email, 'asha@example.com');
  assert.ok(r.rows[0].profile_completed_at);
});

test('complete_consumer_profile rejects a bad email', async () => {
  await asUser(db, 'user_badmail', async (d) => {
    await d.query('select public.ensure_consumer()');
    await expectAppError(d.query(`select public.complete_consumer_profile('Asha Rao', '9876543210', 'nope')`), 'INVALID_EMAIL');
  });
});

test('clear_push_token removes only the caller\'s matching token', async () => {
  await asUser(db, 'user_P', async (d) => {
    await d.query('select public.ensure_consumer()');
    await d.query(`select public.save_push_token('tok_a')`);
    await d.query(`select public.save_push_token('tok_b')`);
  });
  await asUser(db, 'user_Q', async (d) => {
    await d.query('select public.ensure_consumer()');
    await d.query(`select public.save_push_token('tok_a')`);
  });
  await asUser(db, 'user_P', (d) => d.query(`select public.clear_push_token('tok_a')`));
  const r = await db.query(`select c.clerk_user_id, p.token from public.push_tokens p
                            join public.consumers c on c.id = p.consumer_id order by 1, 2`);
  assert.deepEqual(r.rows, [
    { clerk_user_id: 'user_P', token: 'tok_b' },
    { clerk_user_id: 'user_Q', token: 'tok_a' },
  ]);
});