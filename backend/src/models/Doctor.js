const mongoose = require('mongoose');

const tones = ['pine', 'copper', 'gold', 'clay', 'ink', 'sage'];

const doctorSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    specialty: { type: String, required: true, trim: true },
    credentials: { type: String, required: true, trim: true },
    years: { type: Number, required: true, min: 0 },
    bio: { type: String, required: true, trim: true },
    days: { type: String, required: true, trim: true },
    hours: { type: String, default: '', trim: true },
    appointmentPhone: { type: String, default: '', trim: true },
    appointmentPhoneHref: { type: String, default: '', trim: true },
    focus: { type: [String], default: [] },
    initials: { type: String, required: true, trim: true },
    tone: { type: String, enum: tones, default: 'pine' },
    photo: { type: String, default: '', trim: true },
    photos: {
      type: [String],
      default: [],
      validate: {
        validator(value) {
          return Array.isArray(value) && value.length <= 5;
        },
        message: 'A doctor can have at most 5 photos',
      },
    },
    active: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);

function normalizePhotos(ret) {
  const photos = Array.isArray(ret.photos)
    ? ret.photos.map((item) => String(item || '').trim()).filter(Boolean).slice(0, 5)
    : [];
  if (!photos.length && ret.photo) {
    photos.push(String(ret.photo).trim());
  }
  ret.photos = photos;
  ret.photo = photos[0] || '';
}

doctorSchema.pre('validate', function normalizeDoctorPhotos(next) {
  const photos = Array.isArray(this.photos)
    ? this.photos.map((item) => String(item || '').trim()).filter(Boolean).slice(0, 5)
    : [];
  if (!photos.length && this.photo) {
    photos.push(String(this.photo).trim());
  }
  this.photos = photos;
  this.photo = photos[0] || '';
  next();
});

doctorSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform(_doc, ret) {
    ret.id = ret.slug || ret._id.toString();
    ret._id = ret._id.toString();
    normalizePhotos(ret);
    return ret;
  },
});

module.exports = mongoose.model('Doctor', doctorSchema);
