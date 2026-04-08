import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { db } from './database.js'; // Keep for migration
import { connectDB } from './mongodb.js';
import { User } from './models/User.js';
import { Paper } from './models/Paper.js';
import { Contact } from './models/Contact.js';
import cloudinary from './cloudinary.js';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import schedule from 'node-schedule';
import { sendMockTestNotification, sendContactQueryEmail } from './mailer.js';

// Initialize MongoDB
const mongoConn = await connectDB();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadDir = path.join(__dirname, 'uploads');

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure multer storage (Memory storage for Cloudinary compatibility)
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = 'your-super-secret-jwt-key-replace-in-production';

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(uploadDir));

// --- Base Route ---
app.get('/', (req, res) => {
  res.send('<h2>Gen-Z Exam Pro API is running! (Cloud Enabled)</h2><p>All endpoints are under /api</p>');
});

// --- Authentication Middleware ---
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.status(401).json({ message: 'No token provided' });

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ message: 'Invalid token' });
    req.user = user;
    next();
  });
};

// --- AUTH ROUTES ---

// Register
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, standard, stream, combination } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered.' });
    }

    const id = Math.random().toString(36).substr(2, 9);
    const role = 'user';
    const adminEmails = [
      'bharathrohit2005@gmail.com',
      'rachanaks7783@gmail.com',
      'meddathsadiya36@gmail.com',
      'chitra.tr05@gmail.com',
      'nayanahg26@gmail.com'
    ];

    if (adminEmails.includes(email)) {
       return res.status(400).json({ message: 'Use login for this special admin account' });
    }
    const hash = await bcrypt.hash(password, 10);

    const newUser = new User({
      id,
      name,
      email,
      password_hash: hash,
      role,
      standard,
      stream,
      combination
    });

    await newUser.save();

    const userObj = newUser.toObject();
    delete userObj.password_hash;
    const token = jwt.sign(userObj, JWT_SECRET, { expiresIn: '24h' });
    res.status(201).json({ user: userObj, token });
  } catch (error) {
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

// Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const adminAccounts = {
      'bharathrohit2005@gmail.com': 'Bharath Rohit',
      'rachanaks7783@gmail.com': 'Rachana KS',
      'meddathsadiya36@gmail.com': 'Sadiya',
      'chitra.tr05@gmail.com': 'Chitra TR',
      'nayanahg26@gmail.com': 'Nayana HG'
    };

    if (adminAccounts[email] && password === 'Genzexam@45') {
      const user = { 
        id: `admin-${email.split('@')[0]}`, 
        name: adminAccounts[email], 
        email, 
        role: 'admin', 
        standard: 'Admin' 
      };
      const token = jwt.sign(user, JWT_SECRET, { expiresIn: '24h' });
      return res.json({ user, token });
    }

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'User not found. Please register first.' });

    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) return res.status(400).json({ message: 'Invalid password' });

    const userObj = user.toObject();
    delete userObj.password_hash;
    const token = jwt.sign(userObj, JWT_SECRET, { expiresIn: '24h' });
    res.json({ user: userObj, token });
  } catch (error) {
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

// Update Profile
app.put('/api/users/profile', authenticateToken, upload.single('file'), async (req, res) => {
  try {
    const { bio, institution } = req.body;
    const userId = req.user.id;

    const user = await User.findOne({ id: userId });
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (req.file) {
      // Upload to Cloudinary
      const uploadResult = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { 
            folder: 'profiles',
            public_id: userId,
            resource_type: 'image'
          },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        );
        stream.end(req.file.buffer);
      });
      user.photo = uploadResult.secure_url;
    }

    if (bio !== undefined) user.bio = bio;
    if (institution !== undefined) user.institution = institution;

    await user.save();

    const userObj = user.toObject();
    delete userObj.password_hash;
    const token = jwt.sign(userObj, JWT_SECRET, { expiresIn: '24h' });
    res.json({ user: userObj, token });
  } catch (error) {
    res.status(500).json({ message: 'Profile update error: ' + error.message });
  }
});

// --- PAYMENT ROUTES (UPI) ---

app.post('/api/payment/verify-upi', authenticateToken, async (req, res) => {
  try {
    const { tier, utr } = req.body;
    const userId = req.user.id;

    if (!utr || utr.length < 12) {
      return res.status(400).json({ message: "Invalid UTR. Please enter a 12-digit transaction number." });
    }

    const expiry = new Date();
    if (tier === 'yearly') expiry.setFullYear(expiry.getFullYear() + 1);
    else if (tier === 'half-yearly') expiry.setMonth(expiry.getMonth() + 6);
    else expiry.setMonth(expiry.getMonth() + 1);

    const user = await User.findOneAndUpdate(
      { id: userId },
      { 
        subscription_tier: tier, 
        subscription_expiry: expiry.toISOString() 
      },
      { new: true }
    );

    if (!user) return res.status(404).json({ message: 'User not found' });

    const userObj = user.toObject();
    delete userObj.password_hash;
    const token = jwt.sign(userObj, JWT_SECRET, { expiresIn: '24h' });
    res.json({ message: "Payment verified successfully", user: userObj, token });
  } catch (error) {
    res.status(500).json({ message: 'Payment verification failed: ' + error.message });
  }
});

// --- PAPERS ROUTES ---

// List Papers
app.get('/api/papers', authenticateToken, async (req, res) => {
  try {
    const papers = await Paper.find();
    res.json(papers);
  } catch (error) {
    res.status(500).json({ message: 'Internal server error: ' + error.message });
  }
});

// Create Paper
app.post('/api/papers', authenticateToken, upload.single('file'), async (req, res) => {
  try {
    const { class: pClass, stream, combination, subject, chapter, year, title } = req.body;
    const id = Math.random().toString(36).substr(2, 9);
    
    let fileUrl = req.body.url;

    if (req.file) {
      // Upload to Cloudinary
      const uploadResult = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { 
            folder: 'papers',
            public_id: id,
            resource_type: 'auto'
          },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        );
        stream.end(req.file.buffer);
      });
      fileUrl = uploadResult.secure_url;
    }

    if (!fileUrl) return res.status(400).json({ message: 'Paper file or url is required' });

    const newPaper = new Paper({
      id,
      class: pClass,
      stream,
      combination,
      subject,
      chapter,
      year,
      title,
      url: fileUrl
    });

    await newPaper.save();
    res.status(201).json(newPaper);
  } catch (error) {
    res.status(500).json({ message: 'Failed to upload paper: ' + error.message });
  }
});
// Delete Paper
app.delete('/api/papers/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const paper = await Paper.findOneAndDelete({ id });
    if (!paper) return res.status(404).json({ message: 'Paper not found.' });
    
    // Optional: Delete from Cloudinary if it was a cloud file
    if (paper.url.includes('cloudinary.com')) {
      const publicId = `papers/${paper.id}`;
      await cloudinary.uploader.destroy(publicId);
    }

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete paper: ' + error.message });
  }
});

// Track and Authorize Download
app.post('/api/papers/:id/download', authenticateToken, async (req, res) => {
  try {
    const { id: paperId } = req.params;
    const userId = req.user.id;

    const paper = await Paper.findOne({ id: paperId });
    if (!paper) return res.status(404).json({ message: 'Paper not found' });

    const paperUrl = paper.url;

    // Admin: allow immediately
    if (req.user.role === 'admin') {
      return res.json({ allowed: true, url: paperUrl });
    }

    const user = await User.findOne({ id: userId });
    if (!user) return res.status(404).json({ message: 'User not found' });

    const currentYear = new Date().getFullYear();
    const paperYear = parseInt(paper.year) || currentYear;

    if (user.subscription_tier === 'yearly' || user.subscription_tier === 'half-yearly') {
      return res.json({ allowed: true, url: paperUrl });
    }

    if (user.subscription_tier === 'monthly') {
      if (paperYear >= currentYear - 5) {
        return res.json({ allowed: true, url: paperUrl });
      } else {
        return res.status(403).json({ message: 'Monthly subscription allows access to papers from the last 5 years only. Please upgrade your plan.' });
      }
    }

    // Free tier logic
    if (user.download_count >= 3) {
      return res.status(403).json({ message: 'You have reached the limit of 3 free paper downloads. Please purchase a subscription to download more.' });
    }

    user.download_count += 1;
    await user.save();

    const userObj = user.toObject();
    delete userObj.password_hash;
    const token = jwt.sign(userObj, JWT_SECRET, { expiresIn: '24h' });
    res.json({ allowed: true, url: paperUrl, user: userObj, token });
  } catch (error) {
    res.status(500).json({ message: 'Download error: ' + error.message });
  }
});


// --- CONTACT ROUTE ---

app.post('/api/contact', (req, res) => {
  const { name, email, message } = req.body;
  const id = Date.now().toString();
  const date = new Date().toISOString();

  db.run(
    'INSERT INTO contacts (id, name, email, message, date) VALUES (?, ?, ?, ?, ?)',
    [id, name, email, message, date],
    (err) => {
      if (err) return res.status(500).json({ message: 'Failed to send message.' });
      res.json({ message: 'Your message has been sent successfully!' });
    }
  );
});

// --- MOCK TEST NOTIFICATIONS ---

app.post('/api/mock-test/schedule', authenticateToken, (req, res) => {
  const { subject, chapter, time } = req.body;
  const userEmail = req.user.email;

  if (!time || !subject) {
    return res.status(400).json({ message: 'Subject and Time are required strings.' });
  }

  const now = new Date();
  const [hours, minutes] = time.split(':');
  const scheduledTime = new Date();
  scheduledTime.setHours(parseInt(hours, 10));
  scheduledTime.setMinutes(parseInt(minutes, 10));
  scheduledTime.setSeconds(0);

  if (scheduledTime < now) {
    scheduledTime.setDate(scheduledTime.getDate() + 1); // schedule for tomorrow if time passed
  }

  schedule.scheduleJob(scheduledTime, async () => {
    await sendMockTestNotification(userEmail, subject, chapter, time);
  });

  res.status(200).json({ message: `Scheduled mock test email for ${time}!`, scheduledTime });
});

// --- CONTACT EMAIL ROUTINE ---

app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ message: "Name, email, and message are required." });
    }

    // Save to MongoDB
    const id = Math.random().toString(36).substr(2, 9);
    const newContact = new Contact({
      id,
      name,
      email,
      message,
      date: new Date().toISOString()
    });
    await newContact.save();

    const success = await sendContactQueryEmail(name, email, message);
    
    if (success) {
      res.status(200).json({ message: "Your message has been sent successfully!" });
    } else {
      res.status(500).json({ message: "Message saved, but failed to send email notification." });
    }
  } catch (error) {
    res.status(500).json({ message: "Failed to process contact request: " + error.message });
  }
});

// Export the app for Netlify Functions
export default app;

// Only listen if run directly (local development)
if (process.env.NODE_ENV !== 'production' && !process.env.NETLIFY) {
  app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
}
