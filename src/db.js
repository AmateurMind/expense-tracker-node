const mysql = require('mysql2/promise');
require('dotenv').config();

let pool;

function getMysqlConfig() {
  if (process.env.MYSQL_URL) {
    return process.env.MYSQL_URL;
  }
  const host = process.env.MYSQL_HOST || 'localhost';
  const port = Number(process.env.MYSQL_PORT || 3306);
  const user = process.env.MYSQL_USER || 'root';
  const password = process.env.MYSQL_PASSWORD || '';
  const database = process.env.MYSQL_DATABASE || 'expenses';
  return { host, port, user, password, database, waitForConnections: true, connectionLimit: 10, namedPlaceholders: true };
}

async function getPool() {
  if (!pool) {
    const cfg = getMysqlConfig();
    pool = typeof cfg === 'string' ? mysql.createPool(cfg) : mysql.createPool(cfg);
  }
  return pool;
}

async function query(sql, params = []) {
  const p = await getPool();
  const [rows] = await p.query(sql, params);
  return rows;
}

async function ensureSchema() {
  const p = await getPool();
  await p.query(`
    CREATE TABLE IF NOT EXISTS expenses (
      id BIGINT PRIMARY KEY AUTO_INCREMENT,
      title VARCHAR(255) NOT NULL,
      amount DECIMAL(10,2) NOT NULL,
      category VARCHAR(100),
      occurred_at DATETIME NOT NULL,
      notes TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    );
  `);
}

module.exports = { getPool, query, ensureSchema };
