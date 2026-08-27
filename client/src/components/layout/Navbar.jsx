import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ShieldAlert, Menu, X, LogOut, User, Bell } from 'lucide-react';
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
    `text-sm font-medium transition-colors hover:text-blue-400 ${
      isActive(path) ? 'text-blue-500 font-semibold' : 'text-slate-300'
    }`;

  return (
    <nav className="sticky top-0 z-40 w-full border-b border-slate-800 bg-slate-950/80 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="bg-blue-600/10 p-2 rounded-lg border border-blue-500/20 group-hover:bg-blue-600/25 transition-all">
              <ShieldAlert className="h-5 w-5 text-blue-500" />
            </div>
            <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-blue-400 to-indigo-300 bg-clip-text text-transparent">
              SafeCheck
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            {currentUser ? (
              <>
                {currentUser.role === 'student' && (
                  <>
                    <Link to="/student/dashboard" className={linkClass('/student/dashboard')}>Dashboard</Link>
                    <Link to="/student/journey/new" className={linkClass('/student/journey/new')}>New Journey</Link>
                    <Link to="/student/contacts" className={linkClass('/student/contacts')}>Trusted Contacts</Link>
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
                <div className="flex items-center gap-4 pl-4 border-l border-slate-800">
                  <div className="flex items-center gap-2 text-slate-300">
                    <User size={16} className="text-slate-400" />
                    <span className="text-xs max-w-[120px] truncate">{currentUser.name}</span>
                  </div>
                  <Button variant="outline" size="sm" onClick={handleLogout} className="text-slate-400 hover:text-red-400">
                    <LogOut size={14} />
                    Logout
                  </Button>
                </div>
              </>
            ) : (
              <>
                <Link to="/" className={linkClass('/')}>Home</Link>
                <Link to="/about" className={linkClass('/about')}>About</Link>
                <Link to="/login" className={linkClass('/login')}>Login</Link>
                <Button variant="primary" size="sm" onClick={() => navigate('/register')}>
                  Register
                </Button>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="inline-flex items-center justify-center rounded-md p-2 text-slate-400 hover:bg-slate-900 hover:text-slate-200 transition-colors"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-850 bg-slate-950 px-4 py-4 space-y-3">
          {currentUser ? (
            <>
              {currentUser.role === 'student' && (
                <>
                  <Link to="/student/dashboard" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-base font-medium text-slate-350 hover:text-slate-100">Dashboard</Link>
                  <Link to="/student/journey/new" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-base font-medium text-slate-350 hover:text-slate-100">New Journey</Link>
                  <Link to="/student/contacts" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-base font-medium text-slate-350 hover:text-slate-100">Trusted Contacts</Link>
                  <Link to="/student/alerts" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-base font-medium text-slate-350 hover:text-slate-100">Alerts</Link>
                </>
              )}
              {currentUser.role === 'trusted_contact' && (
                <>
                  <Link to="/contact/dashboard" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-base font-medium text-slate-350 hover:text-slate-100">Dashboard</Link>
                  <Link to="/contact/alerts" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-base font-medium text-slate-350 hover:text-slate-100">Shared Alerts</Link>
                </>
              )}
              <div className="pt-4 border-t border-slate-850 space-y-3">
                <div className="flex items-center gap-2 px-2 text-slate-400 text-sm">
                  <User size={16} />
                  <span>Logged in as: {currentUser.name}</span>
                </div>
                <Button variant="outline" size="sm" onClick={handleLogout} className="w-full text-slate-450 hover:text-red-400">
                  <LogOut size={14} />
                  Logout
                </Button>
              </div>
            </>
          ) : (
            <>
              <Link to="/" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-base font-medium text-slate-300 hover:text-slate-100">Home</Link>
              <Link to="/about" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-base font-medium text-slate-300 hover:text-slate-100">About</Link>
              <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-base font-medium text-slate-350 hover:text-slate-100">Login</Link>
              <Button variant="primary" size="md" className="w-full" onClick={() => { setMobileMenuOpen(false); navigate('/register'); }}>
                Register
              </Button>
            </>
          )}
        </div>
      )}
    </nav>
  );
};
