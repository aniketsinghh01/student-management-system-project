// config/db.js - MySQL connection pool shared by all models
const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'student_mgmt_db',
  waitForConnections: true,
  connectionLimit: 10,
  dateStrings: true          // return DATE columns as 'YYYY-MM-DD' text (avoids timezone shifts)
});

module.exports = pool;
