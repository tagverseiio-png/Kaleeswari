const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { randomBytes } = require('crypto');
const lockfile = require('proper-lockfile');

const router = express.Router();
const uploadDir = path.join(__dirname, '../uploads');
const counterFile = path.join(uploadDir, 'counter.txt');

// Ensure upload directory exists
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

// Read counter
const readCounter = () => {
  if (!fs.existsSync(counterFile)) return 0;
  const val = fs.readFileSync(counterFile, 'utf-8');
  return parseInt(val, 10) || 0;
};

// Increment counter with proper lock
const incrementCounter = async () => {
  const release = await lockfile.lock(counterFile, { retries: 5, stale: 5000 });
  try {
    const current = readCounter() + 1;
    fs.writeFileSync(counterFile, current.toString(), 'utf-8');
    return current;
  } finally {
    await release();
  }
};

// Generate unique filename
const generateUniqueFilename = async (ext) => {
  const uuid = randomBytes(16).toString('hex');
  const index = await incrementCounter();
  return `${uuid}-${index}${ext}`;
};

// Multer storage with async filename
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: async (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    try {
      const name = await generateUniqueFilename(ext);
      cb(null, name);
    } catch (err) {
      cb(err);
    }
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif'];
    cb(null, allowedTypes.includes(file.mimetype));
  }
});

// POST /upload
router.post('/upload', upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  const fileUrl = `/uploads/${req.file.filename}`;
  res.json({ url: fileUrl });
});

module.exports = router;
