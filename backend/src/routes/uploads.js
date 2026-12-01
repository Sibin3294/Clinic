const express = require('express');
const { requireAdmin } = require('../middleware/auth');
const { upload, cloudinaryEnabled, MAX_IMAGE_BYTES } = require('../middleware/upload');
const { uploadImageBuffer } = require('../config/cloudinary');
const { asyncHandler } = require('../utils/asyncHandler');

const router = express.Router();
const maxMb = Math.round(MAX_IMAGE_BYTES / (1024 * 1024));

router.post(
  '/',
  requireAdmin,
  (req, res, next) => {
    upload.single('image')(req, res, (err) => {
      if (err) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({
            message: `Image must be ${maxMb} MB or smaller. Compress the photo and try again.`,
          });
        }
        return res.status(400).json({ message: err.message || 'Upload failed' });
      }
      return next();
    });
  },
  asyncHandler(async (req, res) => {
    if (!req.file) {
      return res.status(400).json({ message: 'Choose an image file to upload' });
    }

    if (cloudinaryEnabled) {
      const uploaded = await uploadImageBuffer(req.file);
      return res.status(201).json({
        url: uploaded.url,
        publicId: uploaded.publicId,
        filename: uploaded.publicId,
        originalName: req.file.originalname,
        size: uploaded.bytes,
        mimeType: req.file.mimetype,
        storage: 'cloudinary',
      });
    }

    // Local fallback when Cloudinary env vars are not set (dev only).
    const url = `/uploads/${req.file.filename}`;
    return res.status(201).json({
      url,
      filename: req.file.filename,
      originalName: req.file.originalname,
      size: req.file.size,
      mimeType: req.file.mimetype,
      storage: 'local',
    });
  }),
);

module.exports = router;
