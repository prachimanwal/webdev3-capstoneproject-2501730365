import express from 'express';
import { body } from 'express-validator';
import {
  validatePromo,
  createBooking,
  getMyBookings,
  getBookingById,
  cancelBooking,
  getEventAttendees,
  verifyCheckIn,
  getOrganizerAnalytics,
} from '../controllers/bookingController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import validateRequest from '../middleware/validateRequest.js';

const router = express.Router();

router.post('/validate-promo', protect, validatePromo);

router.post(
  '/',
  protect,
  [
    body('eventId').isMongoId().withMessage('Valid eventId is required'),
    body('seatIds')
      .isArray({ min: 1, max: 8 })
      .withMessage('Select between 1 and 8 seats'),
    body('paymentMethod')
      .optional()
      .isIn(['UPI', 'Card', 'NetBanking'])
      .withMessage('Invalid payment method'),
  ],
  validateRequest,
  createBooking
);

router.get('/my', protect, getMyBookings);
router.get('/organizer/analytics', protect, authorize('organizer'), getOrganizerAnalytics);
router.get('/event/:eventId/attendees', protect, authorize('organizer'), getEventAttendees);

router.post(
  '/verify-checkin',
  protect,
  authorize('organizer'),
  [body('bookingCode').trim().notEmpty().withMessage('Booking code is required')],
  validateRequest,
  verifyCheckIn
);

router.get('/:id', protect, getBookingById);
router.patch('/:id/cancel', protect, cancelBooking);

export default router;
