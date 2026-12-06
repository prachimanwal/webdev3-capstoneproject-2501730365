import Event from '../models/Event.js';
import Booking from '../models/Booking.js';
import {
  parseAndValidateSeats,
  calculateConvenienceFee,
  generateBookingCode,
} from '../utils/seatHelpers.js';
import { applyPromoCode } from '../utils/promoCodes.js';

export const validatePromo = async (req, res) => {
  const { code, subtotal = 0 } = req.body;
  const result = applyPromoCode(code, Number(subtotal));
  if (!result.valid) {
    return res.status(400).json({ success: false, ...result });
  }
  res.status(200).json({ success: true, ...result });
};

export const createBooking = async (req, res, next) => {
  try {
    const { eventId, seatIds, promoCode = '', paymentMethod = 'UPI' } = req.body;

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }
    if (event.status !== 'published') {
      return res.status(400).json({
        success: false,
        message: 'Bookings are closed for this event',
      });
    }

    const seatValidation = parseAndValidateSeats(seatIds, event);
    if (!seatValidation.valid) {
      return res.status(400).json({ success: false, message: seatValidation.message });
    }

    const { seatIds: cleanSeatIds, seats, subtotal } = seatValidation;
    const convenienceFee = calculateConvenienceFee(subtotal);

    let discountAmount = 0;
    let appliedCode = '';
    if (promoCode && String(promoCode).trim()) {
      const promoResult = applyPromoCode(promoCode, subtotal);
      if (!promoResult.valid) {
        return res.status(400).json({ success: false, message: promoResult.message });
      }
      discountAmount = promoResult.discountAmount;
      appliedCode = promoResult.code;
    }

    const totalAmount = Math.max(0, subtotal + convenienceFee - discountAmount);

    // Atomic seat lock: succeeds only if NONE of cleanSeatIds are currently in bookedSeats
    const lockedEvent = await Event.findOneAndUpdate(
      {
        _id: event._id,
        status: 'published',
        bookedSeats: { $nin: cleanSeatIds },
      },
      {
        $addToSet: { bookedSeats: { $each: cleanSeatIds } },
        $inc: { availableSeats: -cleanSeatIds.length },
      },
      { new: true }
    );

    if (!lockedEvent) {
      return res.status(409).json({
        success: false,
        message: 'One or more selected seats were just booked by another user. Please choose different seats.',
      });
    }

    let booking;
    try {
      booking = await Booking.create({
        bookingCode: generateBookingCode(),
        user: req.user._id,
        event: event._id,
        seats,
        subtotal,
        convenienceFee,
        promoCode: appliedCode,
        discountAmount,
        totalAmount,
        paymentMethod,
        status: 'confirmed',
      });
    } catch (createErr) {
      // Roll back seat lock if booking persistence fails
      await Event.findByIdAndUpdate(event._id, {
        $pullAll: { bookedSeats: cleanSeatIds },
        $inc: { availableSeats: cleanSeatIds.length },
      });
      throw createErr;
    }

    const populated = await Booking.findById(booking._id)
      .populate('event', 'title category city venue address eventDate startTime duration posterUrl')
      .populate('user', 'name email phone');

    res.status(201).json({
      success: true,
      message: 'Tickets booked successfully!',
      booking: populated,
    });
  } catch (error) {
    next(error);
  }
};

export const getMyBookings = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = { user: req.user._id };
    if (status && ['confirmed', 'checked-in', 'cancelled'].includes(status)) {
      filter.status = status;
    }

    const bookings = await Booking.find(filter)
      .populate(
        'event',
        'title category city venue address eventDate startTime duration posterUrl status'
      )
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      bookings,
    });
  } catch (error) {
    next(error);
  }
};

export const getBookingById = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('event', 'title category city venue address eventDate startTime duration posterUrl organizer')
      .populate('user', 'name email phone');

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    const isOwner = booking.user._id.toString() === req.user._id.toString();
    const isOrganizer =
      booking.event?.organizer?.toString() === req.user._id.toString();

    if (!isOwner && !isOrganizer) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this booking',
      });
    }

    res.status(200).json({ success: true, booking });
  } catch (error) {
    next(error);
  }
};

export const cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only cancel your own bookings',
      });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'This booking is already cancelled',
      });
    }

    if (booking.status === 'checked-in') {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel a ticket that has already been checked in at the venue',
      });
    }

    booking.status = 'cancelled';
    booking.cancelledAt = new Date();
    await booking.save();

    const seatIds = booking.seats.map((s) => s.seatId);
    await Event.findByIdAndUpdate(booking.event, {
      $pullAll: { bookedSeats: seatIds },
      $inc: { availableSeats: seatIds.length },
    });

    const populated = await Booking.findById(booking._id).populate(
      'event',
      'title category city venue address eventDate startTime duration posterUrl status'
    );

    res.status(200).json({
      success: true,
      message: 'Booking cancelled and seats released',
      booking: populated,
    });
  } catch (error) {
    next(error);
  }
};

export const getEventAttendees = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.eventId);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    if (event.organizer.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view attendees for this event',
      });
    }

    const bookings = await Booking.find({ event: event._id })
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 });

    const summary = bookings.reduce(
      (acc, b) => {
        if (b.status !== 'cancelled') {
          acc.ticketsSold += b.seats.length;
          acc.revenue += b.totalAmount;
        }
        if (b.status === 'checked-in') acc.checkedInBookings += 1;
        if (b.status === 'confirmed') acc.confirmedBookings += 1;
        if (b.status === 'cancelled') acc.cancelledBookings += 1;
        return acc;
      },
      {
        ticketsSold: 0,
        revenue: 0,
        checkedInBookings: 0,
        confirmedBookings: 0,
        cancelledBookings: 0,
      }
    );

    res.status(200).json({
      success: true,
      event: {
        _id: event._id,
        title: event.title,
        venue: event.venue,
        city: event.city,
        eventDate: event.eventDate,
        totalSeats: event.totalSeats,
        availableSeats: event.availableSeats,
      },
      summary,
      bookings,
    });
  } catch (error) {
    next(error);
  }
};

export const verifyCheckIn = async (req, res, next) => {
  try {
    const code = String(req.body.bookingCode || '').trim().toUpperCase();
    if (!code) {
      return res.status(400).json({
        success: false,
        message: 'Booking code is required for check-in',
      });
    }

    const booking = await Booking.findOne({ bookingCode: code })
      .populate('event', 'title organizer venue eventDate startTime')
      .populate('user', 'name email phone');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: `No ticket found with code ${code}`,
      });
    }

    if (!booking.event || booking.event.organizer.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'This ticket belongs to another organizer’s event',
      });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: `Ticket ${code} was cancelled and cannot be checked in`,
      });
    }

    if (booking.status === 'checked-in') {
      return res.status(409).json({
        success: false,
        message: `Ticket ${code} is already checked in (${booking.user?.name})`,
        booking,
      });
    }

    booking.status = 'checked-in';
    booking.checkedInAt = new Date();
    await booking.save();

    res.status(200).json({
      success: true,
      message: `Checked in ${booking.user?.name} (${booking.seats.map((s) => s.seatId).join(', ')})`,
      booking,
    });
  } catch (error) {
    next(error);
  }
};

export const getOrganizerAnalytics = async (req, res, next) => {
  try {
    const events = await Event.find({ organizer: req.user._id });
    const eventIds = events.map((e) => e._id);

    const bookings = await Booking.find({ event: { $in: eventIds } })
      .populate('event', 'title category city')
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    let totalTicketsSold = 0;
    let totalRevenue = 0;
    let checkedInCount = 0;
    const categoryRevenue = {};

    for (const b of bookings) {
      if (b.status !== 'cancelled') {
        totalTicketsSold += b.seats.length;
        totalRevenue += b.totalAmount;
        const cat = b.event?.category || 'Other';
        categoryRevenue[cat] = (categoryRevenue[cat] || 0) + b.totalAmount;
      }
      if (b.status === 'checked-in') {
        checkedInCount += b.seats.length;
      }
    }

    const activeEvents = events.filter((e) => e.status === 'published').length;

    res.status(200).json({
      success: true,
      analytics: {
        totalEvents: events.length,
        activeEvents,
        totalTicketsSold,
        checkedInSeats: checkedInCount,
        totalRevenue,
        categoryBreakdown: Object.entries(categoryRevenue).map(([category, revenue]) => ({
          category,
          revenue,
        })),
        recentBookings: bookings.slice(0, 6),
      },
    });
  } catch (error) {
    next(error);
  }
};
