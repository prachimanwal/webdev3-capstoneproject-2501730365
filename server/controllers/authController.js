import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Event from '../models/Event.js';

const signToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const serializeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  phone: user.phone || '',
  organizationName: user.organizationName || '',
  savedEvents: user.savedEvents || [],
  createdAt: user.createdAt,
});

export const register = async (req, res, next) => {
  try {
    const { name, email, password, role, phone, organizationName } = req.body;

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    const assignedRole = role === 'organizer' ? 'organizer' : 'user';
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      role: assignedRole,
      phone: phone ? phone.trim() : '',
      organizationName:
        assignedRole === 'organizer' && organizationName
          ? organizationName.trim()
          : '',
    });

    const token = signToken(user._id);
    res.status(201).json({
      success: true,
      message: 'Account created successfully',
      token,
      user: serializeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const token = signToken(user._id);
    res.status(200).json({
      success: true,
      message: 'Logged in successfully',
      token,
      user: serializeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

export const logout = async (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Logged out successfully',
  });
};

export const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'savedEvents',
      select:
        'title category city venue eventDate startTime posterUrl seatPricing availableSeats totalSeats averageRating reviewCount status',
    });

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.status(200).json({
      success: true,
      user: serializeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const { name, phone, organizationName } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (name !== undefined) user.name = name.trim();
    if (phone !== undefined) user.phone = phone.trim();
    if (user.role === 'organizer' && organizationName !== undefined) {
      user.organizationName = organizationName.trim();
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: serializeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

export const toggleSavedEvent = async (req, res, next) => {
  try {
    const { eventId } = req.params;
    const eventExists = await Event.exists({ _id: eventId });
    if (!eventExists) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    const user = await User.findById(req.user._id);
    const alreadySaved = user.savedEvents.some((id) => id.toString() === eventId);

    if (alreadySaved) {
      user.savedEvents = user.savedEvents.filter((id) => id.toString() !== eventId);
    } else {
      user.savedEvents.push(eventId);
    }

    await user.save();
    await user.populate({
      path: 'savedEvents',
      select:
        'title category city venue eventDate startTime posterUrl seatPricing availableSeats totalSeats averageRating reviewCount status',
    });

    res.status(200).json({
      success: true,
      saved: !alreadySaved,
      message: !alreadySaved ? 'Added to saved events' : 'Removed from saved events',
      savedEvents: user.savedEvents,
    });
  } catch (error) {
    next(error);
  }
};
