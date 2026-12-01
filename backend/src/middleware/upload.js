const fs = require('fs');
const path = require('path');
const multer = require('multer');
const { env } = require('../config/env');
const { cloudinaryEnabled } = require('../config/cloudinary');

const uploadsDir = env.uploadsDir;

if (!cloudinaryEnabled && !fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const allowed = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

const diskStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
    const safeExt = ['.jpg', '.jpeg', '.png', '.webp', '.gif'].includes(ext) ? ext : '.jpg';
    const base = path
      .basename(file.originalname, path.extname(file.originalname))
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40);
    cb(null, `${Date.now()}-${base || 'image'}${safeExt}`);
  },
});

/** Keep under Cloudinary free-plan image upload limit (10 MB). */
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

const upload = multer({
  storage: cloudinaryEnabled ? multer.memoryStorage() : diskStorage,
  limits: { fileSize: MAX_IMAGE_BYTES },
  fileFilter: (_req, file, cb) => {
    if (!allowed.has(file.mimetype)) {
      cb(new Error('Only JPEG, PNG, WebP, or GIF images are allowed'));
      return;
    }
    cb(null, true);
  },
});

module.exports = { upload, uploadsDir, cloudinaryEnabled, MAX_IMAGE_BYTES };
