require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

async function cleanup() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    console.log('🧹 CustomWorks Data Cleanup');
    console.log('═══════════════════════════════════════');

    // 1. Delete all whatsapp notification logs
    const waResult = await client.query('DELETE FROM whatsapp_notifications');
    console.log(`✓ Cleared ${waResult.rowCount} whatsapp/email notification logs`);

    // 2. Delete all payment records
    const payResult = await client.query('DELETE FROM payments');
    console.log(`✓ Cleared ${payResult.rowCount} payment records`);

    // 3. Delete all orders (this will cascade due to FK)
    const orderResult = await client.query('DELETE FROM orders');
    console.log(`✓ Cleared ${orderResult.rowCount} orders`);

    // 4. Delete all leads
    const leadResult = await client.query('DELETE FROM leads');
    console.log(`✓ Cleared ${leadResult.rowCount} leads`);

    // 5. Reset settings to defaults (keeps the keys, resets values)
    await client.query(`
      UPDATE settings SET value = 'true' WHERE key LIKE 'email_%'
    `);
    console.log(`✓ Reset email notification settings to defaults`);

    await client.query('COMMIT');
    console.log('═══════════════════════════════════════');
    console.log('✅ All dummy/test data purged. Database is clean.');
    console.log('   Admin accounts are preserved.');
    console.log('   Products in the catalog are code-based (not DB), so unaffected.');

  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Cleanup failed:', err);
  } finally {
    client.release();
    await pool.end();
    process.exit(0);
  }
}

cleanup();
