import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { makeDb, asUser, asAnon } from './harness.mjs';

let db;
let A;
let B;

const makeConsumer = (sub) =>
  asUser(db, sub, async (d) => {
    await d.query('select public.ensure_consumer()'); // assumes no arguments
    const r = await d.query('select public.current_consumer_id() as id');
    return r.rows[0].id;
  });

before(async () => {
  db = await makeDb();
  A = await makeConsumer('user_A');
  B = await makeConsumer('user_B');
  // Seed as the superuser (bypasses RLS), like a backend job would.
  await db.query(
    `insert into public.consumer_vehicles (consumer_id, plate) values ($1, 'KA01AB1234'), ($2, 'MH12CD5678')`,
    [A, B],
  );
  await db.query(
    `insert into public.emergency_contacts (consumer_id, name, phone) values ($1, 'Mum', '+919876543210'), ($2, 'Dad', '+919812345678')`,
    [A, B],
  );
});

test('two consumers get two different ids', () => {
  assert.notEqual(A, B);
});

test('A sees only A\'s vehicles and contacts', async () => {
  await asUser(db, 'user_A', async (d) => {
    const v = await d.query('select consumer_id, plate from public.consumer_vehicles');
    assert.equal(v.rows.length, 1);
    assert.equal(v.rows[0].plate, 'KA01AB1234');
    const c = await d.query('select name from public.emergency_contacts');
    assert.deepEqual(c.rows.map((r) => r.name), ['Mum']);
  });
});

test('A cannot read B by id', async () => {
  await asUser(db, 'user_A', async (d) => {
    const r = await d.query('select id from public.consumer_vehicles where consumer_id = $1', [B]);
    assert.equal(r.rows.length, 0);
  });
});

// test('A cannot insert, update or delete vehicles (writes go through RPCs)', async () => {
//   await asUser(db, 'user_A', async (d) => {
//     await assert.rejects(d.query(`insert into public.consumer_vehicles (consumer_id, plate) values ($1, 'KA02XY9999')`, [A]));
//     const u = await d.query(`update public.consumer_vehicles set make = 'x' returning id`);
//     assert.equal(u.rows.length, 0);
//     const del = await d.query(`delete from public.consumer_vehicles returning id`);
//     assert.equal(del.rows.length, 0);
//   });
// });

test('A cannot insert, update or delete vehicles (writes go through RPCs)', async () => {
  await asUser(db, 'user_A', async (d) => {
    await assert.rejects(d.query(`insert into public.consumer_vehicles (consumer_id, plate) values ($1, 'KA02XY9999')`, [A]));
  });
  await asUser(db, 'user_A', async (d) => {
    await assert.rejects(d.query(`update public.consumer_vehicles set make = 'x'`));
  });
  await asUser(db, 'user_A', async (d) => {
    await assert.rejects(d.query(`delete from public.consumer_vehicles`));
  });
});

test('active plans and services are readable by any signed-in user', async () => {
  await asUser(db, 'user_B', async (d) => {
    const p = await d.query('select code from public.consumer_plans order by sort_order');
    assert.deepEqual(p.rows.map((r) => r.code), ['free', 'basic', 'plus']);
    const s = await d.query('select code from public.doorstep_services');
    assert.ok(s.rows.length >= 1);
  });
});

test('inactive plans are hidden', async () => {
  await db.query(`update public.consumer_plans set is_active = false where code = 'plus'`);
  await asUser(db, 'user_A', async (d) => {
    const p = await d.query(`select code from public.consumer_plans where code = 'plus'`);
    assert.equal(p.rows.length, 0);
  });
  await db.query(`update public.consumer_plans set is_active = true where code = 'plus'`);
});

test('anon cannot read anything', async () => {
  await asAnon(db, async (d) => {
    await assert.rejects(d.query('select * from public.consumer_vehicles'));
    await assert.rejects(d.query('select * from public.consumer_plans'));
  });
});

test('an unknown user has no consumer id and sees nothing', async () => {
  await asUser(db, 'user_nobody', async (d) => {
    const r = await d.query('select public.current_consumer_id() as id');
    assert.equal(r.rows[0].id, null);
    const v = await d.query('select * from public.consumer_vehicles');
    assert.equal(v.rows.length, 0);
  });
});