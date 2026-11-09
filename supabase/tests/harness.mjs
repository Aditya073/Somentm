import { PGlite } from '@electric-sql/pglite';
import { readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const migrationsDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'migrations');

// Minimal imitation of what Supabase provides before your migrations run.
const SHIM = `
create schema if not exists auth;
create role anon nologin;
create role authenticated nologin;
create role service_role nologin;
create or replace function auth.jwt() returns jsonb language sql stable as $$
  select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb
$$;
grant usage on schema public, auth to anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;
create publication supabase_realtime;
`;

export async function makeDb() {
  const db = new PGlite();
  await db.exec(SHIM);
  const files = readdirSync(migrationsDir).filter((f) => f.endsWith('.sql')).sort();
  for (const f of files) {
    const sql = readFileSync(join(migrationsDir, f), 'utf8');
    if (!sql.trim()) continue; // three of your migrations are empty files
    try {
      await db.exec(sql);
    } catch (e) {
      throw new Error(`Migration ${f} failed: ${e.message}`);
    }
  }
  return db;
}

// Run fn as a signed-in user (Clerk id in the JWT 'sub' claim).
export async function asUser(db, sub, fn, extraClaims = {}) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, ...extraClaims })]);
  await db.exec('set role authenticated');
  try {
    return await fn(db);
  } finally {
    await db.exec('reset role');
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}

export async function asAnon(db, fn) {
  await db.query("select set_config('request.jwt.claims', '', false)");
  await db.exec('set role anon');
  try {
    return await fn(db);
  } finally {
    await db.exec('reset role');
  }
}

// raise_app_error puts the code in DETAIL. Older RPCs put it in the message,
// so fall back to that until T-11 converts them.
export async function expectAppError(promise, code) {
  await assert.rejects(promise, (e) => {
    const got = e.detail ?? e.message;
    assert.equal(got, code, `expected ${code}, got ${got}`);
    return true;
  });
}