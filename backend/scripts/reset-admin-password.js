const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

if (!process.env.DATABASE_URL) {
  console.log('\n❌ Error: DATABASE_URL is not set in backend/.env!');
  console.log('Your production database is hosted on Neon / Render.');
  console.log('\nPlease run the command with your Neon DATABASE_URL:');
  console.log('  DATABASE_URL="postgres://..." node scripts/reset-admin-password.js Arnav <new_password>\n');
  console.log('Or add DATABASE_URL=postgres://... into your backend/.env file.\n');
  process.exit(1);
}

let bcrypt;
try {
  bcrypt = require(path.resolve(__dirname, '../node_modules/bcryptjs'));
} catch (e) {
  try {
    bcrypt = require('bcryptjs');
  } catch (e2) {
    bcrypt = require('bcrypt');
  }
}

const store = require('../store');

async function main() {
  const username = process.argv[2];
  const newPassword = process.argv[3];

  if (!username || !newPassword) {
    console.log('\n===========================================');
    console.log('   CustomWorks Admin Password Reset Tool');
    console.log('===========================================\n');
    console.log('Usage:');
    console.log('  node scripts/reset-admin-password.js <username> <new_password>\n');
    console.log('Example:');
    console.log('  node scripts/reset-admin-password.js Arnav MyNewSecretPassword123\n');

    try {
      console.log('Looking up existing admins in database...\n');
      const list = await store.pool.query('SELECT id, username, email, is_verified, is_active FROM admins ORDER BY id ASC');
      if (list.rows.length === 0) {
        console.log('No admins found in database.');
      } else {
        console.log('Current registered admins:');
        list.rows.forEach(r => console.log(`  - Username: "${r.username}" | Email: "${r.email}" | Active: ${r.is_active}`));
      }
    } catch (e) {
      console.error('Database connection error:', e.message);
    }
    console.log('');
    process.exit(0);
  }

  try {
    const hash = await bcrypt.hash(newPassword, 12);
    const res = await store.pool.query(
      `UPDATE admins 
       SET password = $1, failed_attempts = 0, locked_until = NULL, is_active = TRUE, is_verified = TRUE 
       WHERE LOWER(username) = LOWER($2) 
       RETURNING id, username, email`,
      [hash, username.trim()]
    );

    if (res.rowCount > 0) {
      console.log(`\n✅ Password successfully updated for admin "${res.rows[0].username}" (${res.rows[0].email})!`);
      console.log(`You can now log in at the admin portal with your new password.\n`);
    } else {
      console.log(`\n❌ No admin found with username matching: "${username}".`);
      const allAdmins = await store.pool.query('SELECT username FROM admins');
      console.log('Existing admin usernames:', allAdmins.rows.map(r => r.username));
      console.log('');
    }
  } catch (err) {
    console.error('\n❌ Error updating password:', err.message);
  } finally {
    process.exit(0);
  }
}

main();
