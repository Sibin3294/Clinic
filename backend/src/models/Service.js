const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    department: { type: String, required: true, trim: true },
    summary: { type: String, required: true, trim: true },
    includes: { type: [String], default: [] },
    suitedFor: { type: String, required: true, trim: true },
    duration: { type: String, required: true, trim: true },
    image: { type: String, default: '', trim: true },
    images: {
      type: [String],
      default: [],
      validate: {
        validator(value) {
          return Array.isArray(value) && value.length <= 5;
        },
        message: 'A service can have at most 5 images',
      },
    },
    active: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);

function normalizeImages(ret) {
  const images = Array.isArray(ret.images)
    ? ret.images.map((item) => String(item || '').trim()).filter(Boolean).slice(0, 5)
    : [];
  if (!images.length && ret.image) {
    images.push(String(ret.image).trim());
  }
  ret.images = images;
  ret.image = images[0] || '';
}

serviceSchema.pre('validate', function normalizeServiceImages(next) {
  const images = Array.isArray(this.images)
    ? this.images.map((item) => String(item || '').trim()).filter(Boolean).slice(0, 5)
    : [];
  if (!images.length && this.image) {
    images.push(String(this.image).trim());
  }
  this.images = images;
  this.image = images[0] || '';
  next();
});

serviceSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform(_doc, ret) {
    ret.id = ret.slug || ret._id.toString();
    ret._id = ret._id.toString();
    normalizeImages(ret);
    return ret;
  },
});

module.exports = mongoose.model('Service', serviceSchema);
