// components/MobileNav.jsx — Bottom navigation for mobile devices
import { Link, useLocation } from 'react-router-dom';
import useAuthStore from '../store/useAuthStore';

export default function MobileNav() {
  const { user } = useAuthStore();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-pinterest-gray-100 md:hidden mobile-nav">
      <div className="flex items-center justify-around h-14 px-2">
        <Link
          to="/"
          className={`flex flex-col items-center gap-0.5 p-2 rounded-lg transition-colors ${
            isActive('/') ? 'text-pinterest-dark' : 'text-pinterest-gray-400'
          }`}
        >
          <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 3l9 8h-3v9h-5v-6h-2v6H6v-9H3l9-8z" />
          </svg>
          <span className="text-[10px] font-medium">Home</span>
        </Link>

        <Link
          to="/search"
          className={`flex flex-col items-center gap-0.5 p-2 rounded-lg transition-colors ${
            isActive('/search') ? 'text-pinterest-dark' : 'text-pinterest-gray-400'
          }`}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <span className="text-[10px] font-medium">Search</span>
        </Link>

        {user && (
          <Link
            to="/create"
            className={`flex flex-col items-center gap-0.5 p-2 rounded-lg transition-colors ${
              isActive('/create') ? 'text-pinterest-dark' : 'text-pinterest-gray-400'
            }`}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span className="text-[10px] font-medium">Create</span>
          </Link>
        )}

        <Link
          to={user ? `/user/${user.id}` : '/login'}
          className={`flex flex-col items-center gap-0.5 p-2 rounded-lg transition-colors ${
            isActive(`/user/${user?.id}`) ? 'text-pinterest-dark' : 'text-pinterest-gray-400'
          }`}
        >
          {user ? (
            <img
              src={user.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.id}`}
              alt={user.name}
              className="w-6 h-6 rounded-full"
            />
          ) : (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          )}
          <span className="text-[10px] font-medium">{user ? 'Profile' : 'Log in'}</span>
        </Link>
      </div>
    </nav>
  );
}
