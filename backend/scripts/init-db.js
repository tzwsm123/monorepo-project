const mysql = require('mysql2/promise');

async function main() {
  const tries = [
    { user: 'root', password: '' },
    { user: 'root', password: 'root' },
    { user: 'root', password: '123456' },
    { user: 'nest', password: 'nest123' },
  ];

  for (const t of tries) {
    try {
      const c = await mysql.createConnection({
        host: '127.0.0.1',
        port: 3306,
        user: t.user,
        password: t.password,
      });
      console.log('connected as', t.user);
      await c.query(
        'CREATE DATABASE IF NOT EXISTS nest_learning DEFAULT CHARACTER SET utf8mb4',
      );
      try {
        await c.query(
          "CREATE USER IF NOT EXISTS 'nest'@'%' IDENTIFIED BY 'nest123'",
        );
        await c.query(
          'GRANT ALL PRIVILEGES ON nest_learning.* TO \'nest\'@\'%\'',
        );
        await c.query('FLUSH PRIVILEGES');
      } catch (e) {
        console.log('user setup skipped:', e.message);
      }
      await c.end();
      console.log('database nest_learning ready');
      return;
    } catch (e) {
      console.log('fail', t.user, e.code || e.message);
    }
  }
  process.exit(1);
}

main();
