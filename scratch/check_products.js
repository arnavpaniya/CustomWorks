const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

// Manually parse .env file
const envPath = path.join(__dirname, '../backend/.env');
let databaseUrl = '';
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  const match = envContent.match(/DATABASE_URL=(.*)/);
  if (match && match[1]) {
    databaseUrl = match[1].trim();
  }
}

if (!databaseUrl) {
  databaseUrl = 'postgresql://neondb_owner:npg_gtM5svV6NyqX@ep-calm-dawn-aqw1ocfk-pooler.c-8.us-east-1.aws.neon.tech/neondb?sslmode=require';
}

const pool = new Pool({
  connectionString: databaseUrl,
  ssl: {
    rejectUnauthorized: false
  }
});

async function main() {
  try {
    const res = await pool.query('SELECT * FROM products ORDER BY id ASC');
    console.log('--- Current Products in Database ---');
    console.log(res.rows);
    console.log('Total:', res.rows.length);
    console.log('------------------------------------');
  } catch (err) {
    console.error('Error querying database:', err);
  } finally {
    await pool.end();
  }
}

main();
