import sqlite3 from 'sqlite3';
import { fileURLToPath } from 'url';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = path.resolve(__dirname, 'server', 'data.db');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database', err.message);
    process.exit(1);
  }
  console.log('Connected to database at', dbPath);

  // Clean up old hardcoded URLs
  db.all('SELECT id, url FROM papers', [], (err, rows) => {
    if (err) {
      console.error(err);
      process.exit(1);
    }

    let count = 0;
    const promises = rows.map(row => {
      if (row.url.includes('/uploads/')) {
        const relativeUrl = '/uploads/' + row.url.split('/uploads/')[1];
        if (relativeUrl !== row.url) {
          count++;
          return new Promise((resolve) => {
            db.run('UPDATE papers SET url = ? WHERE id = ?', [relativeUrl, row.id], resolve);
          });
        }
      }
      return Promise.resolve();
    });

    Promise.all(promises).then(() => {
      console.log(`Cleaned up ${count} paper URLs.`);
      db.close();
    });
  });
});
