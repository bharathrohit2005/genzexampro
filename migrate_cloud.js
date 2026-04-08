import sqlite3 from 'sqlite3';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { User } from './server/models/User.js';
import { Paper } from './server/models/Paper.js';
import { Contact } from './server/models/Contact.js';
import cloudinary from './server/cloudinary.js';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('MONGODB_URI is missing in .env');
  process.exit(1);
}

const dbPath = path.resolve(__dirname, 'server', 'data.db');
const sqliteDb = new sqlite3.Database(dbPath);

async function migrate() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB Atlas');

    // 1. Migrate Users
    console.log('Migrating users...');
    const users = await new Promise((resolve, reject) => {
      sqliteDb.all('SELECT * FROM users', [], (err, rows) => err ? reject(err) : resolve(rows));
    });

    for (const u of users) {
      await User.findOneAndUpdate(
        { id: u.id },
        { ...u },
        { upsert: true }
      );
    }
    console.log(`Migrated ${users.length} users.`);

    // 2. Migrate Contacts
    console.log('Migrating contacts...');
    const contacts = await new Promise((resolve, reject) => {
      sqliteDb.all('SELECT * FROM contacts', [], (err, rows) => err ? reject(err) : resolve(rows));
    });

    for (const c of contacts) {
      await Contact.findOneAndUpdate(
        { id: c.id },
        { ...c },
        { upsert: true }
      );
    }
    console.log(`Migrated ${contacts.length} contacts.`);

    // 3. Migrate Papers & Upload to Cloudinary
    console.log('Migrating papers (this may take a while)...');
    const papers = await new Promise((resolve, reject) => {
      sqliteDb.all('SELECT * FROM papers', [], (err, rows) => err ? reject(err) : resolve(rows));
    });

    for (const p of papers) {
      let finalUrl = p.url;

      // If it's a local file, try to upload to Cloudinary
      if (p.url.startsWith('/uploads/') || !p.url.startsWith('http')) {
        const localPath = path.join(__dirname, 'server', p.url.startsWith('/') ? p.url.substring(1) : p.url);
        
        if (fs.existsSync(localPath)) {
          console.log(`Uploading ${p.title} to Cloudinary...`);
          try {
            const uploadResult = await cloudinary.uploader.upload(localPath, {
              folder: 'papers',
              public_id: p.id,
              resource_type: 'auto'
            });
            finalUrl = uploadResult.secure_url;
            console.log(`Uploaded: ${finalUrl}`);
          } catch (resErr) {
            console.warn(`Cloudinary upload failed for ${p.title}, keeping local path: ${resErr.message}`);
          }
        }
      }

      await Paper.findOneAndUpdate(
        { id: p.id },
        { ...p, url: finalUrl },
        { upsert: true }
      );
    }
    console.log(`Migrated ${papers.length} papers.`);

    console.log('Migration complete! You can now delete data.db and the uploads folder.');
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

migrate();
