import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ShieldAlert, Menu, X, LogOut, User } from 'lucide-react';
import { Button } from '../ui/Button';

export const Navbar = () => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    setMobileMenuOpen(false);
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  const linkClass = (path) =>
    `text-xs font-semibold uppercase tracking-wider transition-all duration-200 hover:text-white ${
      isActive(path) ? 'text-white border-b-2 border-blue-500 pb-1.5' : 'text-slate-400'
    }`;

  return (
    <header className="sticky top-0 z-40 w-full px-4 sm:px-6 lg:px-8 pt-4">
      <div className="mx-auto max-w-7xl border border-white/5 bg-black/45 backdrop-blur-2xl rounded-2xl shadow-[0_12px_40px_rgba(0,0,0,0.6)]">
        <div className="flex h-16 items-center justify-between px-6">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="bg-blue-600/10 p-2 rounded-xl border border-blue-500/25 group-hover:bg-blue-600/20 group-hover:border-blue-500/40 transition-all duration-300">
              <ShieldAlert className="h-5 w-5 text-blue-500 animate-pulse" />
            </div>
            <span className="text-lg font-bold tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
              SafeCheck
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            {currentUser ? (
              <>
                {currentUser.role === 'student' && (
                  <>
                    <Link to="/student/dashboard" className={linkClass('/student/dashboard')}>Hub</Link>
                    <Link to="/student/journey/new" className={linkClass('/student/journey/new')}>New Journey</Link>
                    <Link to="/student/contacts" className={linkClass('/student/contacts')}>Contacts</Link>
                    <Link to="/student/alerts" className={linkClass('/student/alerts')}>Alerts</Link>
                  </>
                )}
                {currentUser.role === 'trusted_contact' && (
                  <>
                    <Link to="/contact/dashboard" className={linkClass('/contact/dashboard')}>Dashboard</Link>
                    <Link to="/contact/alerts" className={linkClass('/contact/alerts')}>Shared Alerts</Link>
                  </>
                )}
                
                {/* User info & Logout */}
                <div className="flex items-center gap-4 pl-4 border-l border-white/10">
                  <div className="flex items-center gap-2 text-slate-300">
                    <div className="bg-white/5 p-1.5 rounded-lg border border-white/5">
                      <User size={13} className="text-slate-400" />
                    </div>
                    <span className="text-xs font-medium max-w-[100px] truncate">{currentUser.name}</span>
                  </div>
                  <Button variant="outline" size="sm" onClick={handleLogout} className="text-slate-400 hover:text-red-400 hover:bg-red-500/10 hover:border-red-500/20 py-1.5 px-3">
                    <LogOut size={13} />
                    Logout
                  </Button>
                </div>
              </>
            ) : (
              <>
                <Link to="/" className={linkClass('/')}>Home</Link>
                <Link to="/about" className={linkClass('/about')}>About</Link>
                <Link to="/login" className={linkClass('/login')}>Login</Link>
                <Button variant="primary" size="sm" className="rounded-xl px-4 py-2" onClick={() => navigate('/register')}>
                  Register
                </Button>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="inline-flex items-center justify-center rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-slate-200 transition-colors"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden mt-2 mx-auto max-w-7xl border border-white/5 bg-slate-950/95 backdrop-blur-2xl rounded-2xl p-5 space-y-4 shadow-[0_12px_40px_rgba(0,0,0,0.6)]">
          {currentUser ? (
            <>
              {currentUser.role === 'student' && (
                <>
                  <Link to="/student/dashboard" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-sm font-semibold text-slate-300 hover:text-white transition-all">Dashboard Hub</Link>
                  <Link to="/student/journey/new" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-sm font-semibold text-slate-300 hover:text-white transition-all">New Journey</Link>
                  <Link to="/student/contacts" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-sm font-semibold text-slate-300 hover:text-white transition-all">Trusted Contacts</Link>
                  <Link to="/student/alerts" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-sm font-semibold text-slate-300 hover:text-white transition-all">Alerts Log</Link>
                </>
              )}
              {currentUser.role === 'trusted_contact' && (
                <>
                  <Link to="/contact/dashboard" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-sm font-semibold text-slate-300 hover:text-white transition-all">Dashboard</Link>
                  <Link to="/contact/alerts" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-sm font-semibold text-slate-300 hover:text-white transition-all">Shared Alerts</Link>
                </>
              )}
              <div className="pt-4 border-t border-white/10 space-y-4">
                <div className="flex items-center gap-2 px-2 text-slate-400 text-xs font-medium">
                  <User size={14} />
                  <span>Logged in as: {currentUser.name}</span>
                </div>
                <Button variant="outline" size="sm" onClick={handleLogout} className="w-full text-slate-450 hover:text-red-400 hover:bg-red-500/10 hover:border-red-500/20 py-2">
                  <LogOut size={13} />
                  Logout
                </Button>
              </div>
            </>
          ) : (
            <>
              <Link to="/" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-sm font-semibold text-slate-300 hover:text-white transition-all">Home</Link>
              <Link to="/about" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-sm font-semibold text-slate-300 hover:text-white transition-all">About</Link>
              <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-sm font-semibold text-slate-300 hover:text-white transition-all">Login</Link>
              <Button variant="primary" size="md" className="w-full py-2.5" onClick={() => { setMobileMenuOpen(false); navigate('/register'); }}>
                Register
              </Button>
            </>
          )}
        </div>
      )}
    </header>
  );
};
