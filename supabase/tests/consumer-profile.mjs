import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { makeDb, asUser, expectAppError } from './harness.mjs';

let db;
before(async () => {
  db = await makeDb();
});

test('ensure_consumer creates one row, and is idempotent', async () => {
  const first = await asUser(db, 'user_C', (d) => d.query('select public.ensure_consumer() as id'));
  const second = await asUser(db, 'user_C', (d) => d.query('select public.ensure_consumer() as id'));
  assert.equal(first.rows[0].id, second.rows[0].id);
  const n = await db.query(`select count(*)::int as n from public.consumers where clerk_user_id = 'user_C'`);
  assert.equal(n.rows[0].n, 1);
});

test('ensure_consumer rejects another role with ROLE_CONFLICT', async () => {
  await expectAppError(
    asUser(db, 'user_driver', (d) => d.query('select public.ensure_consumer()'), { app_role: 'driver' }),
    'ROLE_CONFLICT',
  );
  const n = await db.query(`select count(*)::int as n from public.consumers where clerk_user_id = 'user_driver'`);
  assert.equal(n.rows[0].n, 0);
});

test('ensure_consumer requires a signed-in user', async () => {
  await db.query("select set_config('request.jwt.claims', '', false)");
  await db.exec('set role authenticated');
  try {
    await expectAppError(db.query('select public.ensure_consumer()'), 'NOT_AUTHENTICATED');
  } finally {
    await db.exec('reset role');
  }
});

test('complete_consumer_profile stores a normalised profile', async () => {
  await asUser(db, 'user_D', async (d) => {
    await d.query('select public.ensure_consumer()');
    await d.query(`select public.complete_consumer_profile('  Asha Rao ', '98765 43210')`);
  });
  const r = await db.query(
    `select full_name, phone, profile_completed_at from public.consumers where clerk_user_id = 'user_D'`,
  );
  assert.equal(r.rows[0].full_name, 'Asha Rao');
  assert.equal(r.rows[0].phone, '+919876543210');
  assert.ok(r.rows[0].profile_completed_at);
});

test('complete_consumer_profile validates input', async () => {
  await asUser(db, 'user_E', async (d) => {
    await d.query('select public.ensure_consumer()');
    await expectAppError(d.query(`select public.complete_consumer_profile('A', '9876543210')`), 'INVALID_NAME');
  });
  await asUser(db, 'user_E', async (d) => {
    await expectAppError(d.query(`select public.complete_consumer_profile('Asha Rao', '12345')`), 'INVALID_PHONE');
  });
});

test('complete_consumer_profile fails without a consumer row', async () => {
  await asUser(db, 'user_ghost', (d) =>
    expectAppError(d.query(`select public.complete_consumer_profile('Asha Rao', '9876543210')`), 'NO_CONSUMER'),
  );
});