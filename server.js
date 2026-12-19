const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const defaultContent = require('./data/default-content');

const app = express();
const PORT = process.env.PORT || 3000;
// No built-in default: set STUDIO_PASSWORD in the environment. If missing, a random
// one is generated for this run only (and never printed), so the studio is locked.
const STUDIO_PASSWORD = process.env.STUDIO_PASSWORD || crypto.randomBytes(24).toString('hex');
if (!process.env.STUDIO_PASSWORD) {
  console.warn('WARNING: STUDIO_PASSWORD is not set; Editor Studio login is effectively disabled.');
}
const loginAttempts = new Map(); // ip -> { count, resetAt }
function safeEqual(a, b) {
  const ha = crypto.createHash('sha256').update(String(a)).digest();
  const hb = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

const DATA_DIR = path.join(__dirname, 'data');
const CONTENT_FILE = path.join(DATA_DIR, 'site-content.json');
const INQUIRIES_FILE = path.join(DATA_DIR, 'inquiries.json');
const UPLOADS_DIR = path.join(__dirname, 'uploads');
const BOQ_UPLOADS_DIR = path.join(UPLOADS_DIR, 'boq');
const MEDIA_UPLOADS_DIR = path.join(UPLOADS_DIR, 'media');

for (const dir of [DATA_DIR, UPLOADS_DIR, BOQ_UPLOADS_DIR, MEDIA_UPLOADS_DIR]) {
  fs.mkdirSync(dir, { recursive: true });
}

function readJson(filePath, fallback) {
  try {
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, JSON.stringify(fallback, null, 2), 'utf8');
      return JSON.parse(JSON.stringify(fallback));
    }
    const raw = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    console.error(`Error reading ${filePath}:`, err);
    return JSON.parse(JSON.stringify(fallback));
  }
}

function writeJson(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

// Seed initial files if missing
readJson(CONTENT_FILE, defaultContent);
readJson(INQUIRIES_FILE, []);

// Simple signed session store in memory (persisted across requests while server runs)
const sessions = new Map();

function parseCookies(req) {
  const header = req.headers.cookie || '';
  const cookies = {};
  header.split(';').forEach((part) => {
    const idx = part.indexOf('=');
    if (idx > 0) {
      const k = part.slice(0, idx).trim();
      const v = decodeURIComponent(part.slice(idx + 1).trim());
      cookies[k] = v;
    }
  });
  return cookies;
}

function requireStudioAuth(req, res, next) {
  const cookies = parseCookies(req);
  const token = cookies.fl_studio_token || req.headers['x-studio-token'];
  if (!token || !sessions.has(token)) {
    return res.status(401).json({ error: 'Studio authentication required' });
  }
  const session = sessions.get(token);
  if (Date.now() > session.expiresAt) {
    sessions.delete(token);
    return res.status(401).json({ error: 'Session expired' });
  }
  next();
}

// Multer storage for BOQ uploads
const boqStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, BOQ_UPLOADS_DIR),
  filename: (req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `${Date.now()}-${safeName}`);
  }
});
const uploadBoq = multer({
  storage: boqStorage,
  limits: { fileSize: 25 * 1024 * 1024 } // 25MB
});

// Multer storage for Studio media uploads
const mediaStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, MEDIA_UPLOADS_DIR),
  filename: (req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `${Date.now()}-${safeName}`);
  }
});
const uploadMedia = multer({
  storage: mediaStorage,
  limits: { fileSize: 15 * 1024 * 1024 }
});

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Serve static public & uploads
app.use('/uploads', express.static(UPLOADS_DIR));
app.use(express.static(path.join(__dirname, 'public')));

// Clean multipage routes
const pageRoutes = {
  '/process': 'process.html',
  '/healthcare': 'healthcare.html',
  '/collections': 'collections.html',
  '/lookbook': 'lookbook.html',
  '/estimator': 'estimator.html',
  '/contact': 'contact.html',
  '/studio': 'studio.html'
};

Object.entries(pageRoutes).forEach(([route, file]) => {
  app.get(route, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', file));
  });
});

// ---------------- PUBLIC APIs ----------------

// Get published site content
app.get('/api/content', (req, res) => {
  const content = readJson(CONTENT_FILE, defaultContent);
  res.json(content);
});

// Submit BOQ / Contact Inquiry
app.post('/api/inquiries', uploadBoq.single('attachment'), (req, res) => {
  try {
    const {
      fullName,
      phone,
      email,
      location,
      serviceScope,
      notes,
      briefItems,
      estimatorSummary
    } = req.body;

    if (!fullName || !phone || !email || !location) {
      return res.status(400).json({ error: 'Please fill in all required fields.' });
    }

    let parsedBrief = [];
    try {
      parsedBrief = briefItems ? JSON.parse(briefItems) : [];
    } catch {
      parsedBrief = [];
    }

    let parsedEstimator = null;
    try {
      parsedEstimator = estimatorSummary ? JSON.parse(estimatorSummary) : null;
    } catch {
      parsedEstimator = null;
    }

    const inquiry = {
      id: `INQ-${Date.now().toString(36).toUpperCase()}`,
      createdAt: new Date().toISOString(),
      status: 'New',
      fullName: String(fullName).trim(),
      phone: String(phone).trim(),
      email: String(email).trim(),
      location: String(location).trim(),
      serviceScope: serviceScope || 'Full Turnkey (Design, Supply & Fix)',
      notes: notes || '',
      briefItems: Array.isArray(parsedBrief) ? parsedBrief : [],
      estimatorSummary: parsedEstimator,
      attachment: req.file
        ? {
            originalName: req.file.originalname,
            filename: req.file.filename,
            size: req.file.size,
            url: `/uploads/boq/${req.file.filename}`
          }
        : null
    };

    const inquiries = readJson(INQUIRIES_FILE, []);
    inquiries.unshift(inquiry);
    writeJson(INQUIRIES_FILE, inquiries);

    res.status(201).json({ ok: true, inquiry });
  } catch (err) {
    console.error('Inquiry submission error:', err);
    res.status(500).json({ error: 'Failed to save inquiry.' });
  }
});

// ---------------- STUDIO AUTH APIs ----------------

app.get('/api/studio/session', (req, res) => {
  const cookies = parseCookies(req);
  const token = cookies.fl_studio_token;
  if (token && sessions.has(token) && Date.now() <= sessions.get(token).expiresAt) {
    return res.json({ authenticated: true });
  }
  res.json({ authenticated: false });
});

app.post('/api/studio/login', (req, res) => {
  const { password } = req.body || {};
  const ip = req.headers['x-forwarded-for']?.split(',')[0].trim() || req.socket.remoteAddress;
  const now = Date.now();
  let rec = loginAttempts.get(ip);
  if (!rec || now > rec.resetAt) rec = { count: 0, resetAt: now + 15 * 60 * 1000 };
  if (rec.count >= 8) {
    return res.status(429).json({ error: 'Too many attempts. Try again in 15 minutes.' });
  }
  if (!safeEqual(password || '', STUDIO_PASSWORD)) {
    rec.count++;
    loginAttempts.set(ip, rec);
    return res.status(401).json({ error: 'Invalid studio access key' });
  }
  loginAttempts.delete(ip);
  const token = crypto.randomBytes(24).toString('hex');
  sessions.set(token, {
    createdAt: Date.now(),
    expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000 // 7 days
  });
  res.setHeader(
    'Set-Cookie',
    `fl_studio_token=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${7 * 24 * 3600}${req.headers['x-forwarded-proto'] === 'https' ? '; Secure' : ''}`
  );
  res.json({ authenticated: true });
});

app.post('/api/studio/logout', (req, res) => {
  const cookies = parseCookies(req);
  if (cookies.fl_studio_token) {
    sessions.delete(cookies.fl_studio_token);
  }
  res.setHeader('Set-Cookie', 'fl_studio_token=; HttpOnly; Path=/; Max-Age=0');
  res.json({ ok: true });
});

// ---------------- STUDIO CMS APIs ----------------

app.get('/api/studio/content', requireStudioAuth, (req, res) => {
  const content = readJson(CONTENT_FILE, defaultContent);
  res.json(content);
});

app.put('/api/studio/content', requireStudioAuth, (req, res) => {
  const incoming = req.body;
  if (!incoming || typeof incoming !== 'object' || !incoming.brand || !incoming.hero) {
    return res.status(400).json({ error: 'Invalid site content payload' });
  }
  writeJson(CONTENT_FILE, incoming);
  res.json({ ok: true, savedAt: new Date().toISOString() });
});

app.post('/api/studio/reset', requireStudioAuth, (req, res) => {
  const fresh = JSON.parse(JSON.stringify(defaultContent));
  writeJson(CONTENT_FILE, fresh);
  res.json({ ok: true, content: fresh });
});

// Media Manager
app.get('/api/studio/media', requireStudioAuth, (req, res) => {
  try {
    const files = fs.readdirSync(MEDIA_UPLOADS_DIR).map((filename) => {
      const stat = fs.statSync(path.join(MEDIA_UPLOADS_DIR, filename));
      return {
        filename,
        url: `/uploads/media/${filename}`,
        size: stat.size,
        uploadedAt: stat.mtime.toISOString()
      };
    });
    files.sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt));
    res.json({ files });
  } catch (err) {
    res.status(500).json({ error: 'Could not list media' });
  }
});

app.post('/api/studio/upload', requireStudioAuth, uploadMedia.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }
  res.status(201).json({
    ok: true,
    file: {
      filename: req.file.filename,
      url: `/uploads/media/${req.file.filename}`,
      size: req.file.size
    }
  });
});

app.delete('/api/studio/media/:filename', requireStudioAuth, (req, res) => {
  const safe = path.basename(req.params.filename);
  const target = path.join(MEDIA_UPLOADS_DIR, safe);
  if (fs.existsSync(target)) {
    fs.unlinkSync(target);
  }
  res.json({ ok: true });
});

// Inquiries Inbox
app.get('/api/studio/inquiries', requireStudioAuth, (req, res) => {
  const inquiries = readJson(INQUIRIES_FILE, []);
  res.json({ inquiries });
});

app.patch('/api/studio/inquiries/:id', requireStudioAuth, (req, res) => {
  const inquiries = readJson(INQUIRIES_FILE, []);
  const item = inquiries.find((i) => i.id === req.params.id);
  if (!item) {
    return res.status(404).json({ error: 'Inquiry not found' });
  }
  if (req.body.status) item.status = req.body.status;
  if (typeof req.body.internalNotes === 'string') item.internalNotes = req.body.internalNotes;
  writeJson(INQUIRIES_FILE, inquiries);
  res.json({ ok: true, inquiry: item });
});

app.delete('/api/studio/inquiries/:id', requireStudioAuth, (req, res) => {
  let inquiries = readJson(INQUIRIES_FILE, []);
  inquiries = inquiries.filter((i) => i.id !== req.params.id);
  writeJson(INQUIRIES_FILE, inquiries);
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Firstline Interiors running at http://localhost:${PORT}`);
  console.log(`Editor Studio available at http://localhost:${PORT}/studio`);
});
