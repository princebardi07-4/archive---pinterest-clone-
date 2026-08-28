import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import useAuthStore from '../store/useAuthStore';
import Logo from '../components/Logo';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, error, clearError } = useAuthStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const from = location.state?.from?.pathname || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await login(email, password);
      navigate(from, { replace: true });
    } catch {
      // Error handled in store
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setEmail('demo@archive.dev');
    setPassword('password123');
    try {
      setLoading(true);
      await login('demo@archive.dev', 'password123');
      navigate(from, { replace: true });
    } catch {
      // Error handled in store
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-24 pb-24 px-4 min-h-screen flex items-center justify-center bg-pinterest-gray-50/50">
      <div className="bg-white rounded-pin-xl shadow-xl border border-pinterest-gray-100 p-8 sm:p-10 max-w-md w-full text-center modal-content">
        {/* Brand Logo Badge */}
        <div className="mb-6 flex justify-center">
          <Logo variant="badge" showTagline={true} />
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-pinterest-dark mb-1 tracking-tight">
          Welcome to ARCHIVE
        </h1>
        <p className="text-xs text-pinterest-gray-500 mb-6">
          Find new ideas to experiment with
        </p>

        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-600 text-xs rounded-xl font-medium text-left">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5 text-left">
          <div>
            <label className="block text-xs font-semibold text-pinterest-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => { clearError(); setEmail(e.target.value); }}
              placeholder="Email address"
              className="w-full px-4 py-3 bg-pinterest-gray-100 rounded-xl text-sm focus:bg-white"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-pinterest-gray-700 mb-1">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => { clearError(); setPassword(e.target.value); }}
              placeholder="Password"
              className="w-full px-4 py-3 bg-pinterest-gray-100 rounded-xl text-sm focus:bg-white"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-pinterest-red hover:bg-pinterest-red-hover disabled:opacity-50 text-white font-bold text-sm rounded-full transition shadow-md mt-2"
          >
            {loading ? 'Logging in...' : 'Log in'}
          </button>
        </form>

        {/* Demo Quick Login */}
        <div className="mt-4 pt-4 border-t border-pinterest-gray-100">
          <button
            type="button"
            onClick={handleDemoLogin}
            disabled={loading}
            className="w-full py-2.5 bg-pinterest-gray-100 hover:bg-pinterest-gray-200 text-pinterest-dark text-xs font-bold rounded-full transition"
          >
            ⚡ Quick Demo Login (demo@archive.dev)
          </button>
        </div>

        <p className="text-xs text-pinterest-gray-500 mt-6">
          Not on ARCHIVE yet?{' '}
          <Link to="/signup" className="text-pinterest-dark font-bold hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
