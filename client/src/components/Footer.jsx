import { Link } from 'react-router-dom';
import { Ticket } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="no-print bg-slate-950 text-slate-400 border-t border-slate-800 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-rose-500 to-amber-500 flex items-center justify-center">
                <Ticket className="w-4 h-4 text-white" />
              </div>
              <span className="text-base font-bold text-white">StagePass</span>
            </div>
            <p className="text-xs text-slate-400 max-w-md">
              MERN Stack Event Management &amp; Interactive Ticket Booking Platform with atomic
              seat locking, QR e-tickets, and live organizer check-in analytics.
            </p>
          </div>

          <div className="flex flex-wrap gap-6 text-sm">
            <Link to="/" className="hover:text-white transition-colors">
              Explore Events
            </Link>
            <Link to="/my-bookings" className="hover:text-white transition-colors">
              My Tickets
            </Link>
            <Link to="/saved" className="hover:text-white transition-colors">
              Saved Wishlist
            </Link>
            <Link to="/login" className="hover:text-white transition-colors">
              Sign In
            </Link>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <p>
            Full Stack Web Development Capstone Project &bull; Built by{' '}
            <span className="text-slate-300 font-semibold">Prachi Manwal (2501730365)</span>
          </p>
          <p>MongoDB &bull; Express.js &bull; React.js &bull; Node.js</p>
        </div>
      </div>
    </footer>
  );
}
