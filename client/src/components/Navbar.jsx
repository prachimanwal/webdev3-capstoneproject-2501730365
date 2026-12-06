import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Ticket,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
  Sparkles,
  UserCircle2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-rose-600/20 text-rose-400'
        : 'text-slate-300 hover:text-white hover:bg-slate-800'
    }`;

  return (
    <header className="no-print sticky top-0 z-40 bg-slate-950/95 backdrop-blur-md border-b border-slate-800/80 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-16 flex items-center justify-between gap-4">
          <Link
            to="/"
            className="flex items-center gap-2.5 group shrink-0"
            onClick={() => setMobileOpen(false)}
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-rose-500 to-amber-500 flex items-center justify-center shadow-lg shadow-rose-500/20">
              <Ticket className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight text-white">
                Stage<span className="text-rose-500">Pass</span>
              </span>
              <span className="hidden sm:inline-block ml-2 text-[10px] font-semibold uppercase tracking-widest px-1.5 py-0.5 rounded bg-slate-800 text-amber-400 border border-slate-700">
                Live
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            <NavLink to="/" end className={navLinkClass}>
              <Sparkles className="w-4 h-4" />
              Explore Events
            </NavLink>
            {user && (
              <>
                <NavLink to="/my-bookings" className={navLinkClass}>
                  <Ticket className="w-4 h-4" />
                  My Tickets
                </NavLink>
                <NavLink to="/saved" className={navLinkClass}>
                  <Heart className="w-4 h-4" />
                  Saved
                </NavLink>
                {user.role === 'organizer' && (
                  <NavLink to="/organizer" className={navLinkClass}>
                    <LayoutDashboard className="w-4 h-4" />
                    Organizer Studio
                  </NavLink>
                )}
              </>
            )}
          </nav>

          {/* Desktop Auth Controls */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800">
                  <UserCircle2 className="w-4 h-4 text-rose-400" />
                  <span className="text-sm font-medium text-slate-200 max-w-[140px] truncate">
                    {user.name}
                  </span>
                  <span
                    className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                      user.role === 'organizer'
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                    }`}
                  >
                    {user.role}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-lg text-sm font-semibold text-slate-200 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-lg text-sm font-semibold bg-rose-600 hover:bg-rose-500 text-white shadow-md shadow-rose-600/20 transition-colors"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            className="md:hidden p-2 rounded-lg text-slate-300 hover:bg-slate-800"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-800 bg-slate-950 px-4 py-4 space-y-2">
          <NavLink
            to="/"
            end
            className={navLinkClass}
            onClick={() => setMobileOpen(false)}
          >
            <Sparkles className="w-4 h-4" />
            Explore Events
          </NavLink>
          {user && (
            <>
              <NavLink
                to="/my-bookings"
                className={navLinkClass}
                onClick={() => setMobileOpen(false)}
              >
                <Ticket className="w-4 h-4" />
                My Tickets
              </NavLink>
              <NavLink
                to="/saved"
                className={navLinkClass}
                onClick={() => setMobileOpen(false)}
              >
                <Heart className="w-4 h-4" />
                Saved Events
              </NavLink>
              {user.role === 'organizer' && (
                <NavLink
                  to="/organizer"
                  className={navLinkClass}
                  onClick={() => setMobileOpen(false)}
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Organizer Studio
                </NavLink>
              )}
            </>
          )}
          <div className="pt-3 border-t border-slate-800">
            {user ? (
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-white">{user.name}</p>
                  <p className="text-xs text-slate-400 capitalize">{user.role} account</p>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium bg-slate-800 text-rose-400"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2.5 rounded-lg border border-slate-700 text-sm font-semibold text-slate-200"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2.5 rounded-lg bg-rose-600 text-sm font-semibold text-white"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
