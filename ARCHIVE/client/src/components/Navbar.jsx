// components/Navbar.jsx — Top navigation bar (desktop and mobile)
import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import useAuthStore from '../store/useAuthStore';
import Logo from './Logo';

export default function Navbar() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleLogout = () => {
    logout();
    setShowDropdown(false);
    navigate('/');
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-pinterest-gray-100 shadow-sm">
      <div className="flex items-center h-[68px] px-4 gap-2 max-w-[2000px] mx-auto">
        {/* Logo */}
        <Link to="/" className="flex items-center shrink-0 pr-3 py-1 hover:opacity-95 transition-opacity">
          <Logo variant="horizontal" showTagline={true} />
        </Link>

        {/* Nav Links (desktop) */}
        <div className="hidden md:flex items-center gap-1">
          <Link
            to="/"
            className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
              location.pathname === '/'
                ? 'bg-pinterest-dark text-white'
                : 'text-pinterest-dark hover:bg-pinterest-gray-100'
            }`}
          >
            Home
          </Link>
          {user && (
            <Link
              to="/create"
              className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
                location.pathname === '/create'
                  ? 'bg-pinterest-dark text-white'
                  : 'text-pinterest-dark hover:bg-pinterest-gray-100'
              }`}
            >
              Create
            </Link>
          )}
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="flex-1 mx-2">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <svg className="w-4 h-4 text-pinterest-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search for inspiration"
              className="w-full bg-pinterest-gray-100 rounded-full py-3 pl-10 pr-4 text-sm placeholder-pinterest-gray-500 focus:bg-white focus:ring-2 focus:ring-pinterest-gray-300 transition-all"
              id="search-input"
            />
          </div>
        </form>

        {/* Right side actions */}
        <div className="flex items-center gap-1 shrink-0">
          {user ? (
            <>
              {/* Notifications placeholder */}
              <button className="hidden sm:flex w-10 h-10 rounded-full items-center justify-center hover:bg-pinterest-gray-100 transition-colors" title="Notifications">
                <svg className="w-5 h-5 text-pinterest-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
              </button>

              {/* Messages placeholder */}
              <button className="hidden sm:flex w-10 h-10 rounded-full items-center justify-center hover:bg-pinterest-gray-100 transition-colors" title="Messages">
                <svg className="w-5 h-5 text-pinterest-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </button>

              {/* Profile dropdown */}
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setShowDropdown(!showDropdown)}
                  className="flex items-center gap-1 p-1 rounded-full hover:bg-pinterest-gray-100 transition-colors"
                  id="profile-menu-btn"
                >
                  <img
                    src={user.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.id}`}
                    alt={user.name}
                    className="w-8 h-8 rounded-full bg-pinterest-gray-200"
                  />
                  <svg className={`w-3 h-3 text-pinterest-gray-500 transition-transform ${showDropdown ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {showDropdown && (
                  <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-pinterest-gray-100 py-2 animate-scale-in">
                    <div className="px-4 py-3 border-b border-pinterest-gray-100">
                      <p className="font-semibold text-sm">{user.name}</p>
                      <p className="text-xs text-pinterest-gray-500">{user.email}</p>
                    </div>
                    <Link
                      to={`/user/${user.id}`}
                      className="flex items-center gap-3 px-4 py-3 hover:bg-pinterest-gray-50 transition-colors text-sm"
                      onClick={() => setShowDropdown(false)}
                    >
                      <svg className="w-5 h-5 text-pinterest-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      Your Profile
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-3 w-full px-4 py-3 hover:bg-pinterest-gray-50 transition-colors text-sm text-left"
                    >
                      <svg className="w-5 h-5 text-pinterest-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                      </svg>
                      Log out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="px-4 py-2.5 bg-pinterest-red text-white rounded-full text-sm font-semibold hover:bg-pinterest-red-hover transition-colors"
              >
                Log in
              </Link>
              <Link
                to="/signup"
                className="hidden sm:block px-4 py-2.5 bg-pinterest-gray-100 text-pinterest-dark rounded-full text-sm font-semibold hover:bg-pinterest-gray-200 transition-colors"
              >
                Sign up
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
