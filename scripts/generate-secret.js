#!/usr/bin/env node

// Script to generate a secure NextAuth secret
const crypto = require('crypto');

function generateSecret() {
  return crypto.randomBytes(32).toString('base64');
}

console.log('🔐 Generated NextAuth Secret:');
console.log(generateSecret());
console.log('\n📝 Add this to your .env.local file as:');
console.log('NEXTAUTH_SECRET=your-generated-secret-here');
console.log('\n⚠️  Keep this secret secure and never commit it to version control!');
