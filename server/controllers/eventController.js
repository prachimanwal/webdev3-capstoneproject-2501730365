import mongoose from 'mongoose';
import Event, { EVENT_CATEGORIES } from '../models/Event.js';
import Booking from '../models/Booking.js';
import Review from '../models/Review.js';

const ROW_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

async function recalculateEventRating(eventId) {
  const stats = await Review.aggregate([
    { $match: { event: new mongoose.Types.ObjectId(eventId) } },
    {
      $group: {
        _id: '$event',
        avgRating: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    await Event.findByIdAndUpdate(eventId, {
      averageRating: Number(stats[0].avgRating.toFixed(1)),
      reviewCount: stats[0].count,
    });
  } else {
    await Event.findByIdAndUpdate(eventId, {
      averageRating: 0,
      reviewCount: 0,
    });
  }
}

export const getEvents = async (req, res, next) => {
  try {
    const {
      search,
      category,
      city,
      maxPrice,
      sort = 'date_asc',
      featured,
      page = 1,
      limit = 12,
    } = req.query;

    const filter = { status: 'published' };

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (city && city !== 'All') {
      filter.city = { $regex: new RegExp(`^${city.trim()}$`, 'i') };
    }

    if (featured === 'true') {
      filter.featured = true;
    }

    if (maxPrice && !Number.isNaN(Number(maxPrice))) {
      filter['seatPricing.silver'] = { $lte: Number(maxPrice) };
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { title: regex },
        { description: regex },
        { venue: regex },
        { city: regex },
        { category: regex },
        { tags: regex },
      ];
    }

    let sortObj = { eventDate: 1 };
    if (sort === 'price_asc') sortObj = { 'seatPricing.silver': 1 };
    else if (sort === 'price_desc') sortObj = { 'seatPricing.silver': -1 };
    else if (sort === 'rating') sortObj = { averageRating: -1, reviewCount: -1 };
    else if (sort === 'popular') sortObj = { availableSeats: 1, featured: -1 };

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(50, Math.max(1, Number(limit) || 12));
    const skip = (pageNum - 1) * limitNum;

    const [events, total, cities] = await Promise.all([
      Event.find(filter)
        .populate('organizer', 'name organizationName')
        .sort(sortObj)
        .skip(skip)
        .limit(limitNum),
      Event.countDocuments(filter),
      Event.distinct('city', { status: 'published' }),
    ]);

    res.status(200).json({
      success: true,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      cities: cities.sort(),
      categories: EVENT_CATEGORIES,
      events,
    });
  } catch (error) {
    next(error);
  }
};

export const getOrganizerEvents = async (req, res, next) => {
  try {
    const events = await Event.find({ organizer: req.user._id }).sort({ createdAt: -1 });
    const eventIds = events.map((e) => e._id);

    const bookingStats = await Booking.aggregate([
      {
        $match: {
          event: { $in: eventIds },
          status: { $in: ['confirmed', 'checked-in'] },
        },
      },
      {
        $group: {
          _id: '$event',
          ticketsSold: { $sum: { $size: '$seats' } },
          revenue: { $sum: '$totalAmount' },
          checkedInCount: {
            $sum: { $cond: [{ $eq: ['$status', 'checked-in'] }, 1, 0] },
          },
          bookingCount: { $sum: 1 },
        },
      },
    ]);

    const statsMap = new Map(bookingStats.map((s) => [s._id.toString(), s]));

    const enriched = events.map((ev) => {
      const stat = statsMap.get(ev._id.toString()) || {
        ticketsSold: 0,
        revenue: 0,
        checkedInCount: 0,
        bookingCount: 0,
      };
      const occupancyPct = ev.totalSeats
        ? Math.round(((ev.totalSeats - ev.availableSeats) / ev.totalSeats) * 100)
        : 0;
      return {
        ...ev.toObject(),
        stats: {
          ...stat,
          occupancyPct,
        },
      };
    });

    res.status(200).json({
      success: true,
      events: enriched,
    });
  } catch (error) {
    next(error);
  }
};

export const getEventById = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id).populate(
      'organizer',
      'name email organizationName'
    );

    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    const reviews = await Review.find({ event: event._id })
      .populate('user', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      event,
      reviews,
    });
  } catch (error) {
    next(error);
  }
};

export const createEvent = async (req, res, next) => {
  try {
    const {
      title,
      description,
      category,
      city,
      venue,
      address,
      eventDate,
      startTime,
      duration,
      language,
      posterUrl,
      rows = 8,
      cols = 10,
      seatPricing,
      status = 'published',
      featured = false,
      tags = [],
    } = req.body;

    const rowCount = Number(rows);
    const colCount = Number(cols);
    const totalSeats = rowCount * colCount;

    const event = await Event.create({
      title: title.trim(),
      description: description.trim(),
      category,
      city: city.trim(),
      venue: venue.trim(),
      address: address ? address.trim() : '',
      eventDate,
      startTime: startTime.trim(),
      duration: duration ? duration.trim() : '2h 30m',
      language: language ? language.trim() : 'English / Hindi',
      posterUrl: posterUrl && posterUrl.trim() ? posterUrl.trim() : '/posters/poster-concert.svg',
      organizer: req.user._id,
      rows: rowCount,
      cols: colCount,
      seatPricing: {
        vip: Number(seatPricing.vip),
        gold: Number(seatPricing.gold),
        silver: Number(seatPricing.silver),
      },
      bookedSeats: [],
      totalSeats,
      availableSeats: totalSeats,
      status,
      featured: Boolean(featured),
      tags: Array.isArray(tags)
        ? tags.map((t) => String(t).trim()).filter(Boolean)
        : String(tags)
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean),
    });

    res.status(201).json({
      success: true,
      message: 'Event created successfully',
      event,
    });
  } catch (error) {
    next(error);
  }
};

export const updateEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    if (event.organizer.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to modify this event',
      });
    }

    const {
      title,
      description,
      category,
      city,
      venue,
      address,
      eventDate,
      startTime,
      duration,
      language,
      posterUrl,
      rows,
      cols,
      seatPricing,
      status,
      featured,
      tags,
    } = req.body;

    if (rows !== undefined || cols !== undefined) {
      const nextRows = rows !== undefined ? Number(rows) : event.rows;
      const nextCols = cols !== undefined ? Number(cols) : event.cols;

      for (const booked of event.bookedSeats) {
        const match = /^([A-Z])(\d{1,2})$/.exec(booked);
        if (match) {
          const rIdx = ROW_LETTERS.indexOf(match[1]);
          const cNum = Number(match[2]);
          if (rIdx >= nextRows || cNum > nextCols) {
            return res.status(400).json({
              success: false,
              message: `Cannot shrink venue layout below already booked seat ${booked}`,
            });
          }
        }
      }
      event.rows = nextRows;
      event.cols = nextCols;
      event.totalSeats = nextRows * nextCols;
      event.availableSeats = event.totalSeats - event.bookedSeats.length;
    }

    if (title !== undefined) event.title = title.trim();
    if (description !== undefined) event.description = description.trim();
    if (category !== undefined) event.category = category;
    if (city !== undefined) event.city = city.trim();
    if (venue !== undefined) event.venue = venue.trim();
    if (address !== undefined) event.address = address.trim();
    if (eventDate !== undefined) event.eventDate = eventDate;
    if (startTime !== undefined) event.startTime = startTime.trim();
    if (duration !== undefined) event.duration = duration.trim();
    if (language !== undefined) event.language = language.trim();
    if (posterUrl !== undefined && posterUrl.trim()) event.posterUrl = posterUrl.trim();
    if (featured !== undefined) event.featured = Boolean(featured);

    if (seatPricing) {
      event.seatPricing = {
        vip: Number(seatPricing.vip ?? event.seatPricing.vip),
        gold: Number(seatPricing.gold ?? event.seatPricing.gold),
        silver: Number(seatPricing.silver ?? event.seatPricing.silver),
      };
    }

    if (tags !== undefined) {
      event.tags = Array.isArray(tags)
        ? tags.map((t) => String(t).trim()).filter(Boolean)
        : String(tags)
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean);
    }

    if (status !== undefined) {
      event.status = status;
      if (status === 'cancelled') {
        await Booking.updateMany(
          { event: event._id, status: 'confirmed' },
          { $set: { status: 'cancelled', cancelledAt: new Date() } }
        );
      }
    }

    await event.save();

    res.status(200).json({
      success: true,
      message: 'Event updated successfully',
      event,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    if (event.organizer.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this event',
      });
    }

    await Promise.all([
      Booking.deleteMany({ event: event._id }),
      Review.deleteMany({ event: event._id }),
      Event.findByIdAndDelete(event._id),
    ]);

    res.status(200).json({
      success: true,
      message: 'Event and related records deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

export const upsertReview = async (req, res, next) => {
  try {
    const { id: eventId } = req.params;
    const { rating, comment } = req.body;

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    const review = await Review.findOneAndUpdate(
      { event: eventId, user: req.user._id },
      { rating: Number(rating), comment: comment.trim() },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    ).populate('user', 'name');

    await recalculateEventRating(eventId);
    const updatedEvent = await Event.findById(eventId).select('averageRating reviewCount');

    res.status(200).json({
      success: true,
      message: 'Review submitted successfully',
      review,
      averageRating: updatedEvent.averageRating,
      reviewCount: updatedEvent.reviewCount,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteReview = async (req, res, next) => {
  try {
    const { id: eventId, reviewId } = req.params;
    const review = await Review.findOne({ _id: reviewId, event: eventId });

    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }

    if (review.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own review',
      });
    }

    await Review.findByIdAndDelete(review._id);
    await recalculateEventRating(eventId);
    const updatedEvent = await Event.findById(eventId).select('averageRating reviewCount');

    res.status(200).json({
      success: true,
      message: 'Review deleted',
      averageRating: updatedEvent.averageRating,
      reviewCount: updatedEvent.reviewCount,
    });
  } catch (error) {
    next(error);
  }
};
