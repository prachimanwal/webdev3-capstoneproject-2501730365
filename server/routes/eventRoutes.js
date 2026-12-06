import express from 'express';
import { body } from 'express-validator';
import {
  getEvents,
  getOrganizerEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  upsertReview,
  deleteReview,
} from '../controllers/eventController.js';
import { EVENT_CATEGORIES } from '../models/Event.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import validateRequest from '../middleware/validateRequest.js';

const router = express.Router();

const eventValidationRules = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Event title is required')
    .isLength({ min: 3, max: 140 })
    .withMessage('Title must be between 3 and 140 characters'),
  body('description').trim().notEmpty().withMessage('Event description is required'),
  body('category').isIn(EVENT_CATEGORIES).withMessage('Select a valid event category'),
  body('city').trim().notEmpty().withMessage('City is required'),
  body('venue').trim().notEmpty().withMessage('Venue is required'),
  body('eventDate').isISO8601().withMessage('Valid event date is required'),
  body('startTime').trim().notEmpty().withMessage('Start time is required'),
  body('rows')
    .optional()
    .isInt({ min: 4, max: 10 })
    .withMessage('Rows must be between 4 and 10'),
  body('cols')
    .optional()
    .isInt({ min: 6, max: 12 })
    .withMessage('Columns must be between 6 and 12'),
  body('seatPricing.vip')
    .isFloat({ min: 0 })
    .withMessage('VIP price must be 0 or higher'),
  body('seatPricing.gold')
    .isFloat({ min: 0 })
    .withMessage('Gold price must be 0 or higher'),
  body('seatPricing.silver')
    .isFloat({ min: 0 })
    .withMessage('Silver price must be 0 or higher'),
];

router.get('/', getEvents);
router.get('/organizer/mine', protect, authorize('organizer'), getOrganizerEvents);
router.get('/:id', getEventById);

router.post(
  '/',
  protect,
  authorize('organizer'),
  eventValidationRules,
  validateRequest,
  createEvent
);

router.put(
  '/:id',
  protect,
  authorize('organizer'),
  [
    body('category').optional().isIn(EVENT_CATEGORIES).withMessage('Invalid category'),
    body('rows').optional().isInt({ min: 4, max: 10 }),
    body('cols').optional().isInt({ min: 6, max: 12 }),
  ],
  validateRequest,
  updateEvent
);

router.delete('/:id', protect, authorize('organizer'), deleteEvent);

router.post(
  '/:id/reviews',
  protect,
  [
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
    body('comment')
      .trim()
      .isLength({ min: 3, max: 500 })
      .withMessage('Comment must be between 3 and 500 characters'),
  ],
  validateRequest,
  upsertReview
);

router.delete('/:id/reviews/:reviewId', protect, deleteReview);

export default router;
