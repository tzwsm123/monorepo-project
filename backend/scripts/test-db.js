const mysql = require('mysql2/promise');

(async () => {
  try {
    const c = await mysql.createConnection({
      host: '127.0.0.1',
      user: 'root',
      password: 'root123',
    });
    console.log('LOGIN_OK');
    await c.query(
      'CREATE DATABASE IF NOT EXISTS nest_learning DEFAULT CHARACTER SET utf8mb4',
    );
    const [rows] = await c.query("SHOW DATABASES LIKE 'nest_learning'");
    console.log(rows);
    await c.end();
  } catch (e) {
    console.log('FAIL', e.code, e.message);
    process.exit(1);
  }
})();
