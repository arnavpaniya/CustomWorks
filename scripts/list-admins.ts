#!/usr/bin/env node
// Run from the repository root with Node 22+: node --experimental-strip-types scripts/list-admins.ts
// Prints account metadata only; run in a trusted terminal and handle output as sensitive.
const { createRequire } = require('node:module');
const path = require('node:path');
const backendRequire = createRequire(path.resolve(process.cwd(), 'backend/package.json'));
backendRequire('dotenv').config({ path: path.resolve(process.cwd(), 'backend/.env') });
const { Pool } = backendRequire('pg');

async function main() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required.');
  const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
  try {
    const { rows } = await pool.query(`
      SELECT id, username, email, role, created_at, last_login
      FROM admins
      ORDER BY id
    `);
    process.stdout.write(`${JSON.stringify(rows, null, 2)}\n`);
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
});
