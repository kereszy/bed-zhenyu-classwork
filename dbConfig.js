require('dotenv').config();

const port = Number(process.env.DB_PORT || 1433);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('DB_PORT must be a valid TCP port');
}

module.exports = {
  server: process.env.DB_SERVER || 'localhost',
  port,
  database: process.env.DB_NAME || 'NPBookstore',
  user: process.env.DB_USER || 'npbookstore_user',
  password: process.env.DB_PASSWORD || '',
  options: {
    trustServerCertificate:
      (process.env.DB_TRUST_SERVER_CERTIFICATE || 'true').toLowerCase() === 'true',
  },
};

