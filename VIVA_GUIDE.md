# StagePass Capstone Viva & Demonstration Guide

**Student:** Prachi Manwal (`2501730365`)  
**Project:** StagePass — Event Management & Ticket Booking System (Theme 6)

---

## 1. 4-Minute Live Demo Flow
1. **Home & Discovery (`/`):** Show the dark spotlight hero, search bar, 6 category pills, city/budget filters, and sort dropdown.
2. **Sign In as Attendee (`/login`):** Click the one-click **Prachi Manwal (Attendee)** button to log in (`prachi@stagepass.in`).
3. **Interactive Seat Selection (`/events/:id`):** Open *Arijit Singh: Symphony Under The Stars*, select VIP (`A-B`), Gold (`C-E`), or Silver (`F-H`) seats on the curved-stage seat map, apply promo code `STAGE20`, choose `UPI`, and click **Confirm & Pay**. Show the instant **QR E-Ticket modal** and Print button.
4. **My Tickets & Cancellation (`/my-bookings`):** Filter by status tabs, reopen an e-ticket QR modal, and demonstrate cancelling a confirmed ticket (then revisit the event seat map to show the seats were released back).
5. **Wishlist & Reviews:** Toggle the heart icon to save an event, visit `/saved`, and submit a 5-star review showing live rating recalculation.
6. **Organizer Studio (`/organizer`):** Sign in as **StagePass Live (Organizer)** (`organizer@stagepass.in`), inspect KPI cards and category revenue chart, create/edit an event, open an **Attendee Roster**, and verify a booking code (`STP-PR2501`) in the **Live Gate Check-In Verifier**.

---

## 2. Top Viva Questions & Concise Answers

1. **Why did you choose the MERN stack?**  
   MongoDB stores flexible event seat-map arrays (`bookedSeats`) and nested pricing cleanly as JSON-like documents, Express + Node provide a fast REST API with middleware pipelines, and React delivers a reactive component-based UI for real-time seat selection.

2. **How do you prevent two users from booking the same seat at the same time?**  
   In `server/controllers/bookingController.js`, `createBooking` uses an atomic MongoDB `Event.findOneAndUpdate()` with filter `{ _id, status: 'published', bookedSeats: { $nin: cleanSeatIds } }` and update `{ $addToSet: { bookedSeats: { $each: cleanSeatIds } }, $inc: { availableSeats: -count } }`. Because MongoDB executes single-document updates atomically, a concurrent second request receives `null` and gets HTTP `409 Conflict`.

3. **How are prices and discounts secured against client tampering?**  
   The client only sends `eventId`, `seatIds`, and `promoCode`. The server (`parseAndValidateSeats` and `applyPromoCode`) looks up the event's `seatPricing` in MongoDB, calculates the subtotal, 5% convenience fee, and promo discount server-side, and persists the computed `totalAmount`.

4. **How does authentication and Role-Based Access Control (RBAC) work?**  
   Passwords are hashed using `bcryptjs` (salt rounds 10) in a Mongoose pre-save hook (`User.js`). On login, the server signs a `JWT` containing the user ID. `protect` middleware verifies the `Authorization: Bearer <token>` header and attaches `req.user`, while `authorize('organizer')` blocks non-organizers with HTTP `403 Forbidden`.

5. **How do you handle booking cancellation without leaving stale seat counts?**  
   `cancelBooking` checks ownership and ensures the ticket is `confirmed` (not already `checked-in` or `cancelled`), updates the booking status to `cancelled`, and runs `Event.findByIdAndUpdate` with `$pullAll: { bookedSeats: seatIds }` and `$inc: { availableSeats: seatIds.length }`.

6. **How are event ratings kept accurate?**  
   Each user can create/update one review per event enforced by a compound unique index `{ event: 1, user: 1 }` on `Review`. After every upsert or delete, `recalculateEventRating` runs a MongoDB `$group` aggregation (`$avg` and `$sum`) to update `Event.averageRating` and `Event.reviewCount`.

7. **What happens if an organizer edits venue rows/columns after tickets are sold?**  
   `updateEvent` iterates through `event.bookedSeats` and rejects shrinking `rows` or `cols` with HTTP `400` if any already-booked seat would fall outside the new grid.

8. **What happens if an organizer cancels an entire event?**  
   When `status` is updated to `'cancelled'`, the controller automatically marks all `confirmed` bookings for that event as `'cancelled'`.

9. **Why is `password` set to `select: false` in `User.js`?**  
   It ensures user queries never accidentally leak hashed passwords in API responses; only `login` explicitly calls `.select('+password')` to verify credentials.

10. **What additional features did you build beyond the basic Theme 6 list?**  
    (1) Interactive tiered `VIP / Gold / Silver` seat map, (2) Atomic `$nin` double-booking prevention, (3) Scannable QR digital e-tickets with print stylesheet, (4) Promo code validation engine, (5) Live gate check-in verifier & organizer revenue analytics, and (6) Wishlist + audience reviews.
