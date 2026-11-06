const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const { Pool } = require('pg');

const databaseUrl = process.env.DATABASE_URL || "postgresql://neondb_owner:npg_gtM5svV6NyqX@ep-calm-dawn-aqw1ocfk-pooler.c-8.us-east-1.aws.neon.tech/neondb?sslmode=require";

const pool = new Pool({
  connectionString: databaseUrl,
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

    // 1. Delete all notification logs
    const waResult = await client.query('DELETE FROM whatsapp_notifications');
    console.log(`✓ Cleared ${waResult.rowCount} notification logs`);

    // 2. Delete all payments and webhook events
    const payResult = await client.query('DELETE FROM payments');
    console.log(`✓ Cleared ${payResult.rowCount} payment records`);

    const webhookResult = await client.query('DELETE FROM razorpay_webhook_events');
    console.log(`✓ Cleared ${webhookResult.rowCount} webhook events`);

    // 3. Delete all audit logs
    const auditResult = await client.query('DELETE FROM audit_log');
    console.log(`✓ Cleared ${auditResult.rowCount} audit logs`);

    // 4. Delete all orders and reset order ID sequence
    const orderResult = await client.query('DELETE FROM orders');
    console.log(`✓ Cleared ${orderResult.rowCount} orders`);

    await client.query('ALTER SEQUENCE IF EXISTS order_id_seq RESTART WITH 1');
    console.log('✓ Reset order ID sequence to 1');

    // 5. Delete all leads
    const leadResult = await client.query('DELETE FROM leads');
    console.log(`✓ Cleared ${leadResult.rowCount} leads`);

    // 6. Delete test newsletter subscribers & broadcasts
    const nlSubsResult = await client.query('DELETE FROM newsletter_subscribers');
    console.log(`✓ Cleared ${nlSubsResult.rowCount} newsletter subscribers`);

    const nlBcastsResult = await client.query('DELETE FROM newsletter_broadcasts');
    console.log(`✓ Cleared ${nlBcastsResult.rowCount} newsletter broadcasts`);

    // 7. Delete test page views
    const pvResult = await client.query('DELETE FROM page_views');
    console.log(`✓ Cleared ${pvResult.rowCount} page views`);

    // 8. Delete uploaded files (temp designs, artwork reviews, invoices)
    await client.query(`
      CREATE TABLE IF NOT EXISTS uploaded_files (
        id VARCHAR(255) PRIMARY KEY,
        folder VARCHAR(100) NOT NULL,
        filename VARCHAR(255) NOT NULL,
        original_name VARCHAR(255),
        mime_type VARCHAR(100) NOT NULL DEFAULT 'application/octet-stream',
        data BYTEA NOT NULL,
        size_bytes INTEGER NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
      DELETE FROM uploaded_files;
    `);
    console.log('✓ Cleared uploaded files from DB');

    // 9. Reset notification toggles
    await client.query(`
      UPDATE settings SET value = 'true' WHERE key LIKE 'email_%'
    `);
    console.log(`✓ Reset email notification settings to defaults`);

    await client.query('COMMIT');
    console.log('═══════════════════════════════════════');
    console.log('✅ All test run data purged. Counters reset to 0.');
    console.log('   Admin accounts & product catalog preserved.');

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
