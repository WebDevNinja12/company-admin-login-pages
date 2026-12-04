#!/usr/bin/env node
/**
 * Generate a bcrypt hash for your admin password.
 *
 * Usage:
 *   node scripts/hash-password.js "YourStrongPasswordHere"
 *
 * Then put the output into ADMIN_PASSWORD_HASH in Vercel / .env.local
 */

const bcrypt = require('bcryptjs');

const password = process.argv[2];

if (!password) {
  console.error('Usage: node scripts/hash-password.js "YourPassword"');
  process.exit(1);
}

const saltRounds = 12;
const hash = bcrypt.hashSync(password, saltRounds);

console.log('\nAdd this to your environment variables:\n');
console.log(`ADMIN_PASSWORD_HASH=${hash}\n`);
