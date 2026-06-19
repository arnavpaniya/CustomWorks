const fs = require('fs');
const path = require('path');

// Manually parse .env file and set DATABASE_URL
const envPath = path.join(__dirname, '../backend/.env');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  const match = envContent.match(/DATABASE_URL=(.*)/);
  if (match && match[1]) {
    process.env.DATABASE_URL = match[1].trim();
  }
}

if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = 'postgresql://neondb_owner:npg_gtM5svV6NyqX@ep-calm-dawn-aqw1ocfk-pooler.c-8.us-east-1.aws.neon.tech/neondb?sslmode=require';
}

// Import store.js to trigger initDb() and seeding
const store = require('../backend/store');

async function main() {
  // Wait a few seconds for initDb to complete since it runs asynchronously on import
  console.log('Waiting 5 seconds for database initialization...');
  await new Promise(resolve => setTimeout(resolve, 5000));

  try {
    const res = await store.pool.query('SELECT id, username, email FROM admins');
    console.log('--- Current Admins in Database ---');
    console.log(res.rows);
    console.log('----------------------------------');
  } catch (err) {
    console.error('Error querying database:', err);
  } finally {
    await store.pool.end();
  }
}

main();
