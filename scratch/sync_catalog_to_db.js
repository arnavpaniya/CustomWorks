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

const { PRODUCTS_CATALOG } = require('../client/lib/products-catalog');

async function main() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    
    // Clear old products registry
    await client.query('DELETE FROM products');
    console.log('Cleared existing product registry from database.');

    for (const p of PRODUCTS_CATALOG) {
      // Map variants to a clean comma-separated list of option keys or names
      const variantList = p.options ? p.options.map(opt => opt.name).join(', ') : 'None';
      
      await client.query(
        'INSERT INTO products (id, name, price, stock, status, variants) VALUES ($1, $2, $3, $4, $5, $6)',
        [p.id, p.name, p.basePrice, 100, 'Active', variantList]
      );
      console.log(`Synced product: ${p.id} (${p.name})`);
    }

    await client.query('COMMIT');
    console.log('Successfully synced all catalog products to the database.');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Failed to sync catalog products:', err);
  } finally {
    client.release();
    await pool.end();
  }
}

main();
