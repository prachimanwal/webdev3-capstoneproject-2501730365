import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Event from '../models/Event.js';
import Booking from '../models/Booking.js';
import Review from '../models/Review.js';
import { calculateConvenienceFee, getPriceForTier, getTierForRowIndex } from '../utils/seatHelpers.js';

dotenv.config();

const ROW_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

function buildSeatObjects(seatIds, seatPricing) {
  return seatIds.map((seatId) => {
    const rowIdx = ROW_LETTERS.indexOf(seatId[0]);
    const tier = getTierForRowIndex(rowIdx);
    return {
      seatId,
      tier,
      price: getPriceForTier(tier, seatPricing),
    };
  });
}

async function seedDatabase() {
  await connectDB();

  console.log('Clearing existing StagePass collections...');
  await Promise.all([
    Review.deleteMany({}),
    Booking.deleteMany({}),
    Event.collection.drop().catch(() => {}),
    User.deleteMany({}),
  ]);
  await Event.syncIndexes();

  console.log('Creating demo users & organizer...');
  const prachi = await User.create({
    name: 'Prachi Manwal',
    email: 'prachi@stagepass.in',
    password: 'Prachi@123',
    role: 'user',
    phone: '+91 98765 43210',
  });

  const rohan = await User.create({
    name: 'Rohan Verma',
    email: 'rohan@stagepass.in',
    password: 'User@123',
    role: 'user',
    phone: '+91 98112 44556',
  });

  const organizer = await User.create({
    name: 'Aarav Kapoor',
    email: 'organizer@stagepass.in',
    password: 'Organizer@123',
    role: 'organizer',
    phone: '+91 99100 77889',
    organizationName: 'StagePass Live Productions',
  });

  console.log('Seeding 8 curated events...');
  const eventsData = [
    {
      title: 'Arijit Singh: Symphony Under The Stars',
      description:
        'An unforgettable 3-hour live orchestral arena concert featuring Arijit Singh with a 40-piece symphony ensemble, synchronized LED visuals, and acoustic unplugged ballads.',
      category: 'Concerts',
      city: 'Delhi NCR',
      venue: 'Jawaharlal Nehru Stadium Arena',
      address: 'Pragati Vihar, Lodhi Road, New Delhi',
      eventDate: new Date('2027-01-24T19:00:00+05:30'),
      startTime: '19:00',
      duration: '3h 00m',
      language: 'Hindi / Urdu',
      posterUrl: '/posters/poster-concert.svg',
      organizer: organizer._id,
      rows: 8,
      cols: 10,
      seatPricing: { vip: 2499, gold: 1499, silver: 799 },
      bookedSeats: ['A4', 'A5', 'A6', 'B3', 'B4', 'C5', 'C6', 'D2', 'D3', 'F7', 'F8'],
      featured: true,
      tags: ['Live Music', 'Arena Tour', 'Orchestra'],
    },
    {
      title: 'Interstellar: IMAX 70mm Special Revival',
      description:
        'Experience Christopher Nolan’s sci-fi masterpiece back on the giant laser IMAX dome with remastered 12-channel Hans Zimmer surround sound and an exclusive pre-show featurette.',
      category: 'Movies',
      city: 'Mumbai',
      venue: 'PVR ICON IMAX, Lower Parel',
      address: 'High Street Phoenix, Senapati Bapat Marg, Mumbai',
      eventDate: new Date('2027-01-18T20:15:00+05:30'),
      startTime: '20:15',
      duration: '2h 55m',
      language: 'English',
      posterUrl: '/posters/poster-movie.svg',
      organizer: organizer._id,
      rows: 8,
      cols: 10,
      seatPricing: { vip: 950, gold: 650, silver: 420 },
      bookedSeats: ['A5', 'A6', 'C4', 'C5', 'D5', 'D6', 'E4', 'E5'],
      featured: true,
      tags: ['IMAX', 'Sci-Fi', 'Dolby Atmos'],
    },
    {
      title: 'Zakir Khan Live: Papa Yaar Tour',
      description:
        'Brand new 90-minute storytelling stand-up special by Zakir Khan packed with relatable family nostalgia, sharp punchlines, and heartfelt poetry.',
      category: 'Comedy',
      city: 'Bengaluru',
      venue: 'Good Shepherd Auditorium',
      address: 'Museum Road, Shanthala Nagar, Bengaluru',
      eventDate: new Date('2027-02-02T19:30:00+05:30'),
      startTime: '19:30',
      duration: '1h 45m',
      language: 'Hindi',
      posterUrl: '/posters/poster-comedy.svg',
      organizer: organizer._id,
      rows: 7,
      cols: 10,
      seatPricing: { vip: 1499, gold: 999, silver: 599 },
      bookedSeats: ['A1', 'A2', 'B5', 'B6', 'C3', 'C4', 'E7'],
      featured: false,
      tags: ['Stand-Up', 'Storytelling', 'Weekend'],
    },
    {
      title: 'Full Stack & GenAI Builders Summit 2027',
      description:
        'A hands-on developer conference covering scalable MERN architectures, LLM agent workflows, real-time WebSockets, and live system design clinics with industry SDEs.',
      category: 'Tech & Workshops',
      city: 'Bengaluru',
      venue: 'NIMHANS Convention Centre',
      address: 'Hosur Road, Lakkasandra, Bengaluru',
      eventDate: new Date('2027-02-14T10:00:00+05:30'),
      startTime: '10:00',
      duration: '6h 00m',
      language: 'English',
      posterUrl: '/posters/poster-tech.svg',
      organizer: organizer._id,
      rows: 8,
      cols: 10,
      seatPricing: { vip: 1799, gold: 1199, silver: 699 },
      bookedSeats: ['A3', 'A4', 'C1', 'C2', 'D8', 'D9'],
      featured: true,
      tags: ['MERN', 'AI Engineering', 'Workshop'],
    },
    {
      title: 'Mughal-e-Azam: The Grand Musical',
      description:
        'India’s Broadway-scale theatrical spectacle featuring live classical vocals, 500+ hand-crafted costumes, Kathak choreography, and opulent palace stagecraft.',
      category: 'Theatre',
      city: 'Delhi NCR',
      venue: 'Kamani Auditorium',
      address: '1 Copernicus Marg, Mandi House, New Delhi',
      eventDate: new Date('2027-02-20T18:30:00+05:30'),
      startTime: '18:30',
      duration: '2h 30m',
      language: 'Hindi / Urdu',
      posterUrl: '/posters/poster-theatre.svg',
      organizer: organizer._id,
      rows: 8,
      cols: 10,
      seatPricing: { vip: 2100, gold: 1350, silver: 750 },
      bookedSeats: ['A6', 'A7', 'B5', 'B6', 'C5', 'C6'],
      featured: false,
      tags: ['Musical', 'Classical', 'Broadway'],
    },
    {
      title: 'Pro Premier Badminton Finals Night',
      description:
        'High-voltage championship finals under stadium floodlights featuring top international shuttlers battling across singles and mixed doubles.',
      category: 'Sports',
      city: 'Jaipur',
      venue: 'Sawai Mansingh Indoor Arena',
      address: 'Bhawani Singh Road, Rambagh, Jaipur',
      eventDate: new Date('2027-02-27T17:30:00+05:30'),
      startTime: '17:30',
      duration: '3h 30m',
      language: 'English / Hindi',
      posterUrl: '/posters/poster-sports.svg',
      organizer: organizer._id,
      rows: 8,
      cols: 10,
      seatPricing: { vip: 1600, gold: 950, silver: 499 },
      bookedSeats: ['A2', 'A3', 'B1', 'B2', 'D5', 'D6'],
      featured: false,
      tags: ['Championship', 'Indoor Stadium', 'Finals'],
    },
    {
      title: 'Prateek Kuhad: Silhouettes Acoustic Evening',
      description:
        'Intimate sunset indie-folk concert with warm fairy-lit staging, acoustic guitar sets, and fan-favorite ballads in an open-air amphitheatre.',
      category: 'Concerts',
      city: 'Chandigarh',
      venue: 'Tagore Theatre Amphitheatre',
      address: 'Sector 18B, Chandigarh',
      eventDate: new Date('2027-03-06T18:00:00+05:30'),
      startTime: '18:00',
      duration: '2h 15m',
      language: 'English / Hindi',
      posterUrl: '/posters/poster-indie.svg',
      organizer: organizer._id,
      rows: 6,
      cols: 10,
      seatPricing: { vip: 1899, gold: 1299, silver: 799 },
      bookedSeats: ['A4', 'A5', 'C3', 'C4'],
      featured: false,
      tags: ['Indie', 'Acoustic', 'Sunset'],
    },
    {
      title: 'MAMI Indie Cinema Gala Screening',
      description:
        'Curated double-feature festival premiere followed by a live Q&A panel with award-winning directors and cinematographers.',
      category: 'Movies',
      city: 'Mumbai',
      venue: 'NCPA Tata Theatre',
      address: 'Nariman Point, Marine Drive, Mumbai',
      eventDate: new Date('2027-03-14T19:00:00+05:30'),
      startTime: '19:00',
      duration: '3h 10m',
      language: 'Hindi / English',
      posterUrl: '/posters/poster-cinema.svg',
      organizer: organizer._id,
      rows: 7,
      cols: 10,
      seatPricing: { vip: 850, gold: 550, silver: 350 },
      bookedSeats: ['A4', 'A5', 'D3', 'D4'],
      featured: false,
      tags: ['Film Festival', 'Director Q&A', '4K'],
    },
  ];

  const createdEvents = await Event.insertMany(
    eventsData.map((ev) => {
      const totalSeats = ev.rows * ev.cols;
      return {
        ...ev,
        totalSeats,
        availableSeats: totalSeats - ev.bookedSeats.length,
        status: 'published',
      };
    })
  );

  // Save 2 events to Prachi's wishlist
  prachi.savedEvents = [createdEvents[0]._id, createdEvents[3]._id];
  await prachi.save();

  console.log('Creating sample bookings...');
  const b1Seats = buildSeatObjects(['C5', 'C6'], createdEvents[0].seatPricing);
  const b1Sub = b1Seats.reduce((sum, s) => sum + s.price, 0);
  const b1Fee = calculateConvenienceFee(b1Sub);

  const b2Seats = buildSeatObjects(['A3', 'A4'], createdEvents[3].seatPricing);
  const b2Sub = b2Seats.reduce((sum, s) => sum + s.price, 0);
  const b2Fee = calculateConvenienceFee(b2Sub);

  const b3Seats = buildSeatObjects(['D5', 'D6'], createdEvents[1].seatPricing);
  const b3Sub = b3Seats.reduce((sum, s) => sum + s.price, 0);
  const b3Fee = calculateConvenienceFee(b3Sub);

  const b4Seats = buildSeatObjects(['C3', 'C4'], createdEvents[2].seatPricing);
  const b4Sub = b4Seats.reduce((sum, s) => sum + s.price, 0);
  const b4Fee = calculateConvenienceFee(b4Sub);

  await Booking.create([
    {
      bookingCode: 'STP-PR2501',
      user: prachi._id,
      event: createdEvents[0]._id,
      seats: b1Seats,
      subtotal: b1Sub,
      convenienceFee: b1Fee,
      promoCode: 'STAGE20',
      discountAmount: Math.min(Math.round(b1Sub * 0.2), 600),
      totalAmount: b1Sub + b1Fee - Math.min(Math.round(b1Sub * 0.2), 600),
      status: 'confirmed',
      paymentMethod: 'UPI',
    },
    {
      bookingCode: 'STP-AI2027',
      user: prachi._id,
      event: createdEvents[3]._id,
      seats: b2Seats,
      subtotal: b2Sub,
      convenienceFee: b2Fee,
      promoCode: 'STUDENT150',
      discountAmount: 150,
      totalAmount: b2Sub + b2Fee - 150,
      status: 'checked-in',
      checkedInAt: new Date(),
      paymentMethod: 'Card',
    },
    {
      bookingCode: 'STP-IMX991',
      user: rohan._id,
      event: createdEvents[1]._id,
      seats: b3Seats,
      subtotal: b3Sub,
      convenienceFee: b3Fee,
      promoCode: '',
      discountAmount: 0,
      totalAmount: b3Sub + b3Fee,
      status: 'confirmed',
      paymentMethod: 'UPI',
    },
    {
      bookingCode: 'STP-COM442',
      user: rohan._id,
      event: createdEvents[2]._id,
      seats: b4Seats,
      subtotal: b4Sub,
      convenienceFee: b4Fee,
      promoCode: 'WELCOME10',
      discountAmount: Math.min(Math.round(b4Sub * 0.1), 300),
      totalAmount: b4Sub + b4Fee - Math.min(Math.round(b4Sub * 0.1), 300),
      status: 'checked-in',
      checkedInAt: new Date(),
      paymentMethod: 'NetBanking',
    },
  ]);

  console.log('Creating sample reviews and updating event ratings...');
  const sampleReviews = [
    {
      event: createdEvents[0]._id,
      user: prachi._id,
      rating: 5,
      comment: 'The orchestral acoustics and seat map layout at JLN Stadium make booking effortless!',
    },
    {
      event: createdEvents[0]._id,
      user: rohan._id,
      rating: 5,
      comment: 'Best live concert production in Delhi NCR. Cannot wait for the symphony setlist.',
    },
    {
      event: createdEvents[1]._id,
      user: rohan._id,
      rating: 5,
      comment: '70mm IMAX projection is unmatched. Gold middle rows have the finest viewing angle.',
    },
    {
      event: createdEvents[2]._id,
      user: prachi._id,
      rating: 4,
      comment: 'Zakir Khan’s new set is hilarious and nostalgic—worth every rupee.',
    },
    {
      event: createdEvents[3]._id,
      user: prachi._id,
      rating: 5,
      comment: 'Super insightful MERN + GenAI architecture sessions and smooth QR check-in.',
    },
    {
      event: createdEvents[4]._id,
      user: rohan._id,
      rating: 5,
      comment: 'Breathtaking costumes and live classical music—a true theatrical gem.',
    },
  ];

  await Review.insertMany(sampleReviews);

  const ratingStats = await Review.aggregate([
    {
      $group: {
        _id: '$event',
        avgRating: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  for (const stat of ratingStats) {
    await Event.findByIdAndUpdate(stat._id, {
      averageRating: Number(stat.avgRating.toFixed(1)),
      reviewCount: stat.count,
    });
  }

  console.log('Seed complete! Summary:');
  console.log(`- Users: 3 (Prachi Manwal, Rohan Verma, StagePass Live Productions)`);
  console.log(`- Events: ${createdEvents.length}`);
  console.log(`- Bookings: 4`);
  console.log(`- Reviews: ${sampleReviews.length}`);
  await mongoose.connection.close();
  process.exit(0);
}

seedDatabase().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
