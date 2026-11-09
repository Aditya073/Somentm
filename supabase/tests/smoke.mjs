import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeDb } from './harness.mjs';

test('all migrations apply on a fresh database', async () => {
  const db = await makeDb();
  const r = await db.query("select count(*)::int as n from pg_tables where schemaname = 'public'");
  assert.ok(r.rows[0].n > 0);
});