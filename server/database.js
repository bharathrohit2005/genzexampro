import sqlite3 from 'sqlite3';
import { fileURLToPath } from 'url';
import path from 'path';
import bcrypt from 'bcrypt';
import { supabase } from './supabase.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize SQLite database
const dbPath = path.resolve(__dirname, 'data.db');
export const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database', err.message);
  } else {
    console.log('Connected to the SQLite database.');
    
    // Create Users table
    db.run(`CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT DEFAULT 'user',
      standard TEXT NOT NULL,
      stream TEXT,
      combination TEXT
    )`);

    // Gracefully add new columns in case the table already existed before this update
    db.run("ALTER TABLE users ADD COLUMN bio TEXT", (err) => {});
    db.run("ALTER TABLE users ADD COLUMN photo TEXT", (err) => {});
    db.run("ALTER TABLE users ADD COLUMN subscription_tier TEXT DEFAULT 'free'", (err) => {});
    db.run("ALTER TABLE users ADD COLUMN subscription_expiry TEXT", (err) => {});
    db.run("ALTER TABLE users ADD COLUMN download_count INTEGER DEFAULT 0", (err) => {});
    db.run("ALTER TABLE users ADD COLUMN institution TEXT", (err) => {});


    // Create Papers table
    db.run(`CREATE TABLE IF NOT EXISTS papers (
      id TEXT PRIMARY KEY,
      class TEXT NOT NULL,
      stream TEXT,
      combination TEXT,
      subject TEXT NOT NULL,
      chapter TEXT,
      year TEXT,
      title TEXT NOT NULL,
      url TEXT NOT NULL
    )`);

    // Create Contacts table
    db.run(`CREATE TABLE IF NOT EXISTS contacts (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      message TEXT NOT NULL,
      date TEXT NOT NULL
    )`);
    
    // Seed admin users if no users exist
    db.get('SELECT count(*) as count FROM users', async (err, row) => {
      if (row && row.count <= 1) { // Check if only the default admin or none exists
        console.log('Seeding administrative users...');
        const admins = [
          { name: 'Chitra', email: 'chitra.tr05@gmail.com' },
          { name: 'Nayana', email: 'nayanahg26@gmail.com' },
          { name: 'Meddath', email: 'meddathsadiya36@gmail.com' },
          { name: 'Rachana', email: 'rachanaks7783@gmail.com' }
        ];

        const hash = await bcrypt.hash('Genzexam@45', 10);
        
        admins.forEach(admin => {
          const id = Math.random().toString(36).substr(2, 9);
          db.run(
            'INSERT OR IGNORE INTO users (id, name, email, password_hash, role, standard) VALUES (?, ?, ?, ?, ?, ?)',
            [id, admin.name, admin.email, hash, 'admin', '10th']
          );
        });
        console.log('Admin users seeded successfully.');
      }
    });

    // Seed default papers if no papers exist
    db.get('SELECT count(*) as count FROM papers', (err, row) => {
      if (row && row.count === 0) {
        console.log('Seeding default papers...');
        const initialPapers = [
          {
            id: 'seed-arabic',
            class: '10th',
            subject: 'Arabic',
            year: '2023',
            title: '10th Arabic Annual 2023',
            url: '/papers/10th_arabic_2023.pdf'
          },
          {
            id: 'seed-science',
            class: '10th',
            subject: 'Science',
            year: '2023',
            title: '10th Science Annual 2023',
            url: '/papers/10th_science_2023.pdf'
          },
          {
            id: 'seed-acc',
            class: '2nd PU',
            stream: 'Commerce',
            subject: 'Accountancy',
            year: '2023',
            title: 'Accountancy Final 2023',
            url: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf'
          }
        ];

        initialPapers.forEach(p => {
          db.run(
            `INSERT INTO papers (id, class, stream, subject, year, title, url) VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [p.id, p.class, p.stream || 'General', p.subject, p.year, p.title, p.url]
          );
        });
      }
    });

    if (supabase) {
      console.log('Syncing database schema with Supabase...');
      // Note: Supabase tables are recommended to be created via their SQL editor.
    }
  }
});
