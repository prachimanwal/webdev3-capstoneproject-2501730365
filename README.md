# StagePass — Event Management & Ticket Booking System (MERN Stack)

**Full Stack Web Development Capstone Project**  
**Student Name:** Prachi Manwal  
**Roll Number:** 2501730365  
**Selected Theme:** Theme 6 — Event Management & Ticket Booking System (BookMyShow-style with Interactive Seat Selection)  
**Assessed By:** Mohd Shadav (SDE & Technical Trainer)  

---

## 1. Project Overview

**StagePass** is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) web application enabling users to discover live events, movies, concerts, stand-up comedy, theatre, sports, and tech workshops, pick exact seats on an interactive BookMyShow-style tiered seat map, apply promotional discounts, and receive scannable QR digital e-tickets. Event organizers have a dedicated studio to publish/manage events, track occupancy and revenue analytics, inspect attendee rosters, and verify venue gate check-ins.

### Core Features Implemented
- **Role-Based Authentication & Authorization (`JWT` + `bcryptjs`)**: Registration, login, logout, profile updates, and strict middleware guards separating `user` (Attendee) and `organizer` (Event Organizer) capabilities.
- **Event Discovery & Multi-Criteria Filtering**: Search by title/venue/city/tags, filter by 6 categories (`Movies`, `Concerts`, `Comedy`, `Tech & Workshops`, `Theatre`, `Sports`), city, and max Silver ticket budget, plus sorting (`date_asc`, `price_asc`, `price_desc`, `rating`, `popular`).
- **Organizer Event CRUD**: Organizers can create, edit, cancel, and delete events, customize venue grid dimensions (`rows` × `cols`), configure tiered pricing (`VIP`, `Gold`, `Silver`), and manage publication status.
- **Booking & Cancellation Workflow**: Interactive booking history with status tabs (`Confirmed`, `Checked-In`, `Cancelled`) and atomic seat release upon cancellation.

### Value-Added Features Beyond Minimum Requirements
1. **Interactive Tiered Seat Selection Map (`SeatMap.jsx`)**: Color-coded `VIP` (Rows A–B), `Gold` (Rows C–E), and `Silver` (Rows F+) seating chart with center aisle spacing, hover price tooltips, live max-8-seat enforcement, and booked/selected visual states.
2. **Atomic Concurrency Seat Locking (`$nin` + `$addToSet`)**: MongoDB atomic `findOneAndUpdate` ensures two users cannot book the same seat simultaneously, returning HTTP `409 Conflict` on race conditions and rolling back on persistence failure.
3. **Digital QR E-Tickets & Print Support (`TicketModal.jsx`)**: Generates a perforated e-ticket with a unique `STP-XXXXXX` booking code, scannable QR code (`qrcode.react`), and print/PDF CSS layout.
4. **Promo Code Engine (`WELCOME10`, `STAGE20`, `STUDENT150`)**: Server-validated discount calculation with minimum subtotal and cap rules.
5. **Live Gate Check-In Verifier & Organizer Analytics**: Real-time booking code check-in verification (`checked-in` status + timestamp), revenue breakdown bar charts, and per-event attendee rosters.
6. **Event Wishlist & Audience Reviews**: Authenticated users can bookmark events and post/update 1–5 star reviews with automatic MongoDB aggregation updates on `Event.averageRating`.

---

## 2. Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, React Router v6, Tailwind CSS v3, Axios, Lucide Icons, `qrcode.react`, Vite |
| **Backend** | Node.js, Express.js v4, `express-validator`, `bcryptjs`, `jsonwebtoken`, `helmet`, `cors`, `morgan` |
| **Database** | MongoDB + Mongoose ODM (v8) |

---

## 3. Project Architecture & Folder Structure

```text
stagepass-prachi-2501730365/
├── package.json                     # Root workspace helper scripts
├── README.md                        # Capstone documentation
├── VIVA_GUIDE.md                    # Viva preparation & walkthrough sheet
├── server/
│   ├── server.js                    # Express app entry point & middleware setup
│   ├── .env.example                 # Environment variable template
│   ├── config/db.js                 # MongoDB connection helper
│   ├── models/
│   │   ├── User.js                  # User & Organizer schema + password hashing
│   │   ├── Event.js                 # Event, seat layout & rating schema
│   │   ├── Booking.js               # Ticket booking, fee/promo & check-in schema
│   │   └── Review.js                # Event review & rating schema
│   ├── controllers/
│   │   ├── authController.js        # Register, login, profile, saved events
│   │   ├── eventController.js       # Event CRUD, search/filter, reviews
│   │   └── bookingController.js     # Atomic booking, promo, cancel, check-in, analytics
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── eventRoutes.js
│   │   └── bookingRoutes.js
│   ├── middleware/
│   │   ├── authMiddleware.js        # JWT protect & role authorize
│   │   ├── validateRequest.js       # express-validator error formatter
│   │   └── errorMiddleware.js       # 404 & centralized error handler
│   ├── utils/
│   │   ├── seatHelpers.js           # Seat validation, tier pricing & code generator
│   │   └── promoCodes.js            # Promo code discount rules
│   └── seed/
│       └── seedData.js              # Idempotent database seeder
└── client/
    ├── public/posters/              # Custom SVG poster artwork
    └── src/
        ├── api/axios.js             # Configured Axios client with JWT interceptor
        ├── context/                 # AuthContext & ToastContext
        ├── components/              # Navbar, Footer, SeatMap, TicketModal, EventCard, etc.
        └── pages/                   # Home, EventDetail, MyBookings, SavedEvents, OrganizerDashboard, Login, Register
```

---

## 4. Database Schema Design

- **`User`**: `name`, `email` (unique), `password` (bcrypt hash, `select: false`), `role` (`user` | `organizer`), `phone`, `organizationName`, `savedEvents` (`[ObjectId -> Event]`).
- **`Event`**: `title`, `description`, `category`, `city`, `venue`, `address`, `eventDate`, `startTime`, `duration`, `language`, `posterUrl`, `organizer` (`ObjectId -> User`), `rows`, `cols`, `seatPricing` (`{ vip, gold, silver }`), `bookedSeats` (`[String]`), `totalSeats`, `availableSeats`, `status`, `featured`, `tags`, `averageRating`, `reviewCount`.
- **`Booking`**: `bookingCode` (unique `STP-XXXXXX`), `user` (`ObjectId -> User`), `event` (`ObjectId -> Event`), `seats` (`[{ seatId, tier, price }]`), `subtotal`, `convenienceFee`, `promoCode`, `discountAmount`, `totalAmount`, `status` (`confirmed` | `checked-in` | `cancelled`), `paymentMethod`, `checkedInAt`, `cancelledAt`.
- **`Review`**: `event` (`ObjectId -> Event`), `user` (`ObjectId -> User`), `rating` (1–5), `comment`. Compound unique index `{ event: 1, user: 1 }`.

---

## 5. REST API Reference

### Auth Endpoints (`/api/auth`)
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a new attendee or organizer |
| `POST` | `/api/auth/login` | Public | Authenticate user & issue JWT |
| `POST` | `/api/auth/logout` | Public | Client logout confirmation |
| `GET` | `/api/auth/me` | Protected | Fetch logged-in user profile & wishlist |
| `PUT` | `/api/auth/profile` | Protected | Update name, phone, or studio name |
| `POST` | `/api/auth/saved-events/:eventId` | Protected | Toggle event in user's wishlist |

### Event Endpoints (`/api/events`)
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/events` | Public | List published events with search, filters, sort & pagination |
| `GET` | `/api/events/organizer/mine` | Organizer | List organizer's events with live occupancy & revenue stats |
| `GET` | `/api/events/:id` | Public | Fetch single event details, booked seats & reviews |
| `POST` | `/api/events` | Organizer | Create a new event listing |
| `PUT` | `/api/events/:id` | Organizer | Update event details, pricing, or status |
| `DELETE` | `/api/events/:id` | Organizer | Delete event and related bookings/reviews |
| `POST` | `/api/events/:id/reviews` | Protected | Create or update user review & recalculate event rating |
| `DELETE` | `/api/events/:id/reviews/:reviewId` | Protected | Delete user's own review |

### Booking Endpoints (`/api/bookings`)
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/bookings/validate-promo` | Protected | Validate promo code against ticket subtotal |
| `POST` | `/api/bookings` | Protected | Atomically lock seats & create confirmed booking |
| `GET` | `/api/bookings/my` | Protected | Fetch authenticated user's booking history |
| `GET` | `/api/bookings/:id` | Protected | Fetch single booking (owner or event organizer) |
| `PATCH` | `/api/bookings/:id/cancel` | Protected | Cancel confirmed booking & release seats back to event |
| `GET` | `/api/bookings/event/:eventId/attendees` | Organizer | View attendee roster & summary for an event |
| `POST` | `/api/bookings/verify-checkin` | Organizer | Verify `bookingCode` and mark attendee `checked-in` |
| `GET` | `/api/bookings/organizer/analytics` | Organizer | Aggregate organizer KPIs & category revenue |

---

## 6. Local Setup & Running Instructions

### Prerequisites
- Node.js v18+ and npm
- MongoDB Community Server running locally on `127.0.0.1:27017` (or a MongoDB Atlas URI)

### 1. Install Dependencies
```bash
npm run install:all
```

### 2. Configure Environment Variables
Copy `server/.env.example` to `server/.env` (already preconfigured for local development):
```env
PORT=5001
MONGODB_URI=mongodb://127.0.0.1:27017/stagepass_prachi_2501730365
JWT_SECRET=stagepass_prachi_2501730365_capstone_super_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### 3. Seed Sample Data
```bash
npm run seed
```

### 4. Start Backend & Frontend Servers
Open two terminals:
```bash
# Terminal 1 — Express API (http://localhost:5001)
npm run dev:server

# Terminal 2 — React Vite App (http://localhost:5173)
npm run dev:client
```

---

## 7. Demo Credentials & Promo Codes

| Role | Email | Password |
| --- | --- | --- |
| **Attendee (Student)** | `prachi@stagepass.in` | `Prachi@123` |
| **Attendee 2** | `rohan@stagepass.in` | `User@123` |
| **Event Organizer** | `organizer@stagepass.in` | `Organizer@123` |

**Promo Codes:**
- `WELCOME10` — 10% off up to ₹300 (min subtotal ₹300)
- `STAGE20` — 20% off up to ₹600 (min subtotal ₹800)
- `STUDENT150` — Flat ₹150 off (min subtotal ₹500)

---

## 8. Deployment Guide (Render + Vercel)

1. **Database**: Create a free MongoDB Atlas cluster and copy the connection string into `MONGODB_URI`.
2. **Backend (Render)**:
   - Root directory: `server`
   - Build command: `npm install`
   - Start command: `npm start`
   - Set environment variables: `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN=7d`, `CLIENT_URL=<your-vercel-url>`.
3. **Frontend (Vercel)**:
   - Root directory: `client`
   - Build command: `npm run build`
   - Output directory: `dist`
   - Set environment variable: `VITE_API_URL=https://<your-render-backend>.onrender.com/api`.
