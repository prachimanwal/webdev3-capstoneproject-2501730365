import mongoose from 'mongoose';

export const EVENT_CATEGORIES = [
  'Movies',
  'Concerts',
  'Comedy',
  'Tech & Workshops',
  'Theatre',
  'Sports',
];

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Event title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [140, 'Title cannot exceed 140 characters'],
    },
    description: {
      type: String,
      required: [true, 'Event description is required'],
      trim: true,
      maxlength: [2500, 'Description cannot exceed 2500 characters'],
    },
    category: {
      type: String,
      required: [true, 'Event category is required'],
      enum: {
        values: EVENT_CATEGORIES,
        message: 'Invalid event category',
      },
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
    },
    venue: {
      type: String,
      required: [true, 'Venue name is required'],
      trim: true,
    },
    address: {
      type: String,
      trim: true,
      default: '',
    },
    eventDate: {
      type: Date,
      required: [true, 'Event date is required'],
    },
    startTime: {
      type: String,
      required: [true, 'Start time is required'],
      trim: true,
    },
    duration: {
      type: String,
      trim: true,
      default: '2h 30m',
    },
    language: {
      type: String,
      trim: true,
      default: 'English / Hindi',
    },
    posterUrl: {
      type: String,
      trim: true,
      default: '/posters/poster-concert.svg',
    },
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    rows: {
      type: Number,
      min: [4, 'Minimum 4 rows required'],
      max: [10, 'Maximum 10 rows allowed'],
      default: 8,
    },
    cols: {
      type: Number,
      min: [6, 'Minimum 6 columns required'],
      max: [12, 'Maximum 12 columns allowed'],
      default: 10,
    },
    seatPricing: {
      vip: {
        type: Number,
        required: [true, 'VIP price is required'],
        min: [0, 'Price cannot be negative'],
      },
      gold: {
        type: Number,
        required: [true, 'Gold price is required'],
        min: [0, 'Price cannot be negative'],
      },
      silver: {
        type: Number,
        required: [true, 'Silver price is required'],
        min: [0, 'Price cannot be negative'],
      },
    },
    bookedSeats: {
      type: [String],
      default: [],
    },
    totalSeats: {
      type: Number,
      default: 80,
    },
    availableSeats: {
      type: Number,
      default: 80,
    },
    status: {
      type: String,
      enum: ['published', 'draft', 'cancelled'],
      default: 'published',
    },
    featured: {
      type: Boolean,
      default: false,
    },
    tags: {
      type: [String],
      default: [],
    },
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

eventSchema.index({ category: 1, city: 1, eventDate: 1 });
eventSchema.index({ organizer: 1, createdAt: -1 });
eventSchema.index(
  { title: 'text', description: 'text', venue: 'text', city: 'text' },
  { language_override: 'textSearchLanguage' }
);

const Event = mongoose.model('Event', eventSchema);
export default Event;
