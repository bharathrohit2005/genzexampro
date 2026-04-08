import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = path.join(__dirname, 'server', 'data.db');

const db = new sqlite3.Database(dbPath);

console.log("Cleaning up seed data...");
db.run("DELETE FROM papers WHERE id LIKE 'seed-%'", (err) => {
  if (err) {
    console.error(err);
    process.exit(1);
  }
  console.log("Deleted broken seed papers. Database is now clean for your published PDFs.");
  db.close();
});
