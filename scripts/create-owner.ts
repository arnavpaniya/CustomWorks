#!/usr/bin/env node
// Run once from the repository root with Node 22+: node --experimental-strip-types scripts/create-owner.ts
// The password is entered interactively and is never accepted as a command-line argument.
const { createRequire } = require('node:module');
const path = require('node:path');
const backendRequire = createRequire(path.resolve(process.cwd(), 'backend/package.json'));
require('node:dotenv').config({ path: path.resolve(process.cwd(), 'backend/.env') });
const { Pool } = backendRequire('pg');
const bcrypt = backendRequire('bcryptjs');
backendRequire('dotenv').config({ path: path.resolve(process.cwd(), 'backend/.env') });

function askHidden(prompt) {
  return new Promise((resolve) => {
    const stdin = process.stdin;
    const stdout = process.stdout;
    stdout.write(prompt);
    let value = '';
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding('utf8');
    const onData = (key) => {
      if (key === '\u0003') process.exit(130);
      if (key === '\r' || key === '\n') {
        stdin.setRawMode(false);
        stdin.pause();
        stdin.removeListener('data', onData);
        stdout.write('\n');
        resolve(value);
      } else if (key === '\u007f' || key === '\b') {
        value = value.slice(0, -1);
      } else if (key >= ' ') {
        value += key;
      }
    };
    stdin.on('data', onData);
  });
}

async function main() {
  const username = process.argv[2]?.trim();
  const email = process.argv[3]?.trim();
  if (!username || !email || !process.stdin.isTTY || !process.stdout.isTTY) {
    throw new Error('Usage: node --experimental-strip-types scripts/create-owner.ts <username> <email> (interactive terminal required)');
  }
  const password = await askHidden('Owner password (minimum 12 characters): ');
  if (password.length < 12) throw new Error('Password must be at least 12 characters.');
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required.');

  const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query("SELECT pg_advisory_xact_lock(hashtext('customworks-admin-owner-bootstrap'))");
    await client.query(`CREATE TABLE IF NOT EXISTS admins (
      id SERIAL PRIMARY KEY, username VARCHAR(50) UNIQUE NOT NULL, password VARCHAR(255) NOT NULL,
      email VARCHAR(100) UNIQUE NOT NULL, reset_token VARCHAR(255), reset_token_expires TIMESTAMPTZ,
      is_verified BOOLEAN NOT NULL DEFAULT TRUE, verification_token VARCHAR(255),
      verification_token_expires TIMESTAMPTZ, refresh_token VARCHAR(255), role VARCHAR(50) DEFAULT 'admin',
      profile_pic TEXT, created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP, last_login TIMESTAMPTZ
    )`);
    await client.query("ALTER TABLE admins ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP");
    await client.query('ALTER TABLE admins ADD COLUMN IF NOT EXISTS last_login TIMESTAMPTZ');
    const owners = await client.query("SELECT 1 FROM admins WHERE role = 'owner' LIMIT 1");
    if (owners.rowCount) throw new Error('An owner already exists; refusing to bootstrap another.');
    const passwordHash = await bcrypt.hash(password, 12);
    await client.query(
      "INSERT INTO admins (username, email, password, role, is_verified) VALUES ($1, $2, $3, 'owner', TRUE)",
      [username, email, passwordHash]
    );
    await client.query('COMMIT');
    process.stdout.write('Owner account created. Configure MFA before enabling routine access.\n');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((error) => {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
});
