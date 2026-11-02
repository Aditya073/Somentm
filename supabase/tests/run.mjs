
import { PGlite } from '@electric-sql/pglite';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
  '..'
);

const db = new PGlite();

async function main() {
  const migrationDir = path.join(
    root,
    'supabase',
    'migrations'
  );

  const files = (await readdir(migrationDir))
    .filter(file => file.endsWith('.sql'))
    .sort();

  for (const file of files) {
    console.log(`Applying migration: ${file}`);

    const sql = await readFile(
      path.join(migrationDir, file),
      'utf8'
    );

    await db.exec(sql);
  }

  const seedPath = path.join(root, 'supabase', 'seed.sql');

  try {
    const seed = await readFile(seedPath, 'utf8');

    if (seed.trim()) {
      console.log('Applying seed data...');
      await db.exec(seed);
    }
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }

  // Basic database connectivity assertion
  const result = await db.query('SELECT 1 AS value');

  if (result.rows[0].value !== 1) {
    throw new Error('Database assertion failed');
  }

  console.log('Database tests passed!');
}

main()
  .catch(error => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.close();
  });
