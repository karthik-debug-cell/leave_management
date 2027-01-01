const path = require('path');
const { Pool, types } = require('pg');
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });

// Return DATE columns as plain 'YYYY-MM-DD' strings (avoids timezone day-shifts)
types.setTypeParser(1082, (v) => v);
// Return NUMERIC (e.g. half-day counts like 0.5) as numbers instead of strings
types.setTypeParser(1700, (v) => parseFloat(v));

const connectionString = process.env.DATABASE_URL || '';
if (!connectionString) {
  console.warn('WARNING: DATABASE_URL is not set. PostgreSQL will attempt to connect to localhost:5432.');
}
const useSSL = process.env.NODE_ENV === 'production' ||
  connectionString.includes('sslmode=require') ||
  connectionString.includes('neon.tech');

const pool = new Pool({
  connectionString,
  ...(useSSL ? { ssl: { rejectUnauthorized: false } } : {}),
});
pool.on('error', (err) => console.error('Unexpected PG error', err));

module.exports = pool;
