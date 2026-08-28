import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuthStore from '../store/useAuthStore';
import Logo from '../components/Logo';

export default function Signup() {
  const navigate = useNavigate();
  const { signup, error, clearError } = useAuthStore();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await signup(name, email, password);
      navigate('/');
    } catch {
      // Handled in store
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
          Create an account
        </h1>
        <p className="text-xs text-pinterest-gray-500 mb-6">
          Find your next idea on ARCHIVE
        </p>

        {error && (
          <div className="mb-4 p-3 bg-red-50 text-red-600 text-xs rounded-xl font-medium text-left">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5 text-left">
          <div>
            <label className="block text-xs font-semibold text-pinterest-gray-700 mb-1">
              Full Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => { clearError(); setName(e.target.value); }}
              placeholder="e.g. Jane Doe"
              className="w-full px-4 py-3 bg-pinterest-gray-100 rounded-xl text-sm focus:bg-white"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-pinterest-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => { clearError(); setEmail(e.target.value); }}
              placeholder="name@example.com"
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
              placeholder="At least 6 characters"
              minLength={6}
              className="w-full px-4 py-3 bg-pinterest-gray-100 rounded-xl text-sm focus:bg-white"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-pinterest-red hover:bg-pinterest-red-hover disabled:opacity-50 text-white font-bold text-sm rounded-full transition shadow-md mt-2"
          >
            {loading ? 'Creating account...' : 'Continue'}
          </button>
        </form>

        <p className="text-xs text-pinterest-gray-500 mt-6">
          Already a member?{' '}
          <Link to="/login" className="text-pinterest-dark font-bold hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
