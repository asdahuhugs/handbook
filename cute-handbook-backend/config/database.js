const mysql = require('mysql2');
const dotenv = require('dotenv');

// 加载环境变量
dotenv.config();

// 创建数据库连接池
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'cute_handbook',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4',
  timezone: '+08:00'
});

// 获取数据库连接
const getConnection = () => {
  return new Promise((resolve, reject) => {
    pool.getConnection((err, connection) => {
      if (err) {
        console.error('数据库连接失败:', err.message);
        reject(err);
        return;
      }
      resolve(connection);
    });
  });
};

// 执行SQL查询
const query = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    pool.query(sql, params, (err, results) => {
      if (err) {
        console.error('SQL查询失败:', err.message);
        console.error('SQL:', sql);
        console.error('Params:', params);
        reject(err);
        return;
      }
      resolve(results);
    });
  });
};

// 测试数据库连接
const testConnection = async () => {
  try {
    const results = await query('SELECT 1 + 1 AS result');
    console.log('✅ 数据库连接成功，测试结果:', results[0].result);
    return true;
  } catch (error) {
    console.error('❌ 数据库连接失败:', error.message);
    return false;
  }
};

// 导出数据库连接和查询方法
module.exports = {
  pool,
  getConnection,
  query,
  testConnection
};