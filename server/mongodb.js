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
import dns from 'dns';

// Force use of global DNS to fix ECONNREFUSED / DNS lookup issues
dns.setServers(['1.1.1.1', '8.8.8.8']);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const MONGODB_URI = process.env.MONGODB_URI;

export const connectDB = async () => {
  if (!MONGODB_URI) {
    console.log('MONGODB_URI missing. Cloud database features will be disabled.');
    return null;
  }

  try {
    const conn = await mongoose.connect(MONGODB_URI, {
      family: 4
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    return null;
  }
};
