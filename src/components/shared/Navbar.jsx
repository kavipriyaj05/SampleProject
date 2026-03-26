import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const profileRef = useRef(null);

  // Read user data from localStorage
  const token = localStorage.getItem('lms_token');
  const role = localStorage.getItem('lms_role');
  const userRaw = localStorage.getItem('lms_user');
  const user = userRaw ? JSON.parse(userRaw) : null;

  const isAuthenticated = !!token;

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('lms_token');
    localStorage.removeItem('lms_role');
    localStorage.removeItem('lms_user');
    setIsProfileOpen(false);
    navigate('/login');
  };

  const getInitials = (name) => {
    if (!name) return '?';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getRoleBadgeColor = (r) => {
    switch (r) {
      case 'ADMIN':
        return 'bg-danger-500/10 text-danger-600 ring-danger-500/20';
      case 'MANAGER':
        return 'bg-primary-500/10 text-primary-600 ring-primary-500/20';
      default:
        return 'bg-success-500/10 text-success-600 ring-success-500/20';
    }
  };

  if (!isAuthenticated) return null;

  return (
    <nav className="sticky top-0 z-50 glass border-b border-neutral-200/60 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo / Brand */}
          <Link to={role === 'MANAGER' ? '/manager' : '/dashboard'} className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-lg shadow-primary-500/25 group-hover:shadow-primary-500/40 transition-shadow">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <span className="text-lg font-bold bg-gradient-to-r from-primary-600 to-primary-800 bg-clip-text text-transparent hidden sm:block">
              LMS
            </span>
          </Link>

          {/* Right side */}
          <div className="flex items-center gap-4">
            {/* Role Badge */}
            <span className={`hidden sm:inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ring-1 ring-inset ${getRoleBadgeColor(role)}`}>
              {role}
            </span>

            {/* Profile dropdown */}
            <div className="relative" ref={profileRef}>
              <button
                id="navbar-profile-btn"
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex items-center gap-2.5 p-1.5 rounded-xl hover:bg-neutral-100 transition-colors duration-200 cursor-pointer"
              >
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-sm font-semibold shadow-sm">
                  {getInitials(user?.fullName)}
                </div>
                <div className="hidden md:block text-left">
                  <p className="text-sm font-medium text-neutral-800 leading-tight">{user?.fullName || 'User'}</p>
                  <p className="text-xs text-neutral-500 leading-tight">{user?.employeeId || ''}</p>
                </div>
                <svg className={`w-4 h-4 text-neutral-400 transition-transform duration-200 ${isProfileOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {isProfileOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl bg-white shadow-xl shadow-neutral-900/10 ring-1 ring-neutral-900/5 animate-scale-in origin-top-right">
                  <div className="p-3 border-b border-neutral-100">
                    <p className="text-sm font-semibold text-neutral-800">{user?.fullName}</p>
                    <p className="text-xs text-neutral-500 mt-0.5">{user?.email}</p>
                  </div>
                  <div className="p-1.5">
                    <button
                      id="navbar-logout-btn"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-danger-600 hover:bg-danger-50 rounded-lg transition-colors cursor-pointer"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                      </svg>
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
