const mariadb = require('mariadb');

const pool = mariadb.createPool({
  host: 'serverless-us-central1.sysp0000.db2.skysql.com',
  port: 4039,                  // serverless SkySQL default port
  user: 'dbpgf01514048',
  password: 'JyW+ztR3aK05BQSfTHdlKrch',
  database: 'kal',
  ssl: {
    rejectUnauthorized: true    // verifies the server certificate
    // If using a downloaded CA cert:
    // ca: fs.readFileSync('./certs/skyssl-ca.crt')
  },
  connectionLimit: 10,
  acquireTimeout: 30000,
  connectTimeout: 10000
});

module.exports = pool;
