import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { boardsAPI } from '../api';
import useAuthStore from '../store/useAuthStore';
import MasonryGrid from '../components/MasonryGrid';

export default function BoardDetail({ onOpenSaveModal }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const [board, setBoard] = useState(null);
  const [pins, setPins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editPrivate, setEditPrivate] = useState(false);

  const isOwner = user && board && board.owner_id === user.id;

  useEffect(() => {
    fetchBoard();
  }, [id]);

  const fetchBoard = async () => {
    try {
      setLoading(true);
      const data = await boardsAPI.getById(id);
      setBoard(data);
      setPins(data.pins || []);
      setEditName(data.name || '');
      setEditDesc(data.description || '');
      setEditPrivate(data.is_private === 1);
    } catch (err) {
      console.error('Failed to fetch board:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateBoard = async (e) => {
    e.preventDefault();
    try {
      const updated = await boardsAPI.update(id, {
        name: editName,
        description: editDesc,
        is_private: editPrivate,
      });
      setBoard((prev) => ({ ...prev, ...updated }));
      setIsEditing(false);
    } catch (err) {
      console.error('Failed to update board:', err);
    }
  };

  const handleDeleteBoard = async () => {
    if (!window.confirm('Are you sure you want to delete this board?')) return;
    try {
      await boardsAPI.delete(id);
      navigate(user ? `/user/${user.id}` : '/');
    } catch (err) {
      console.error('Failed to delete board:', err);
    }
  };

  if (loading) {
    return (
      <div className="pt-28 pb-20 max-w-4xl mx-auto flex flex-col items-center px-4">
        <div className="h-8 w-64 rounded skeleton mb-3" />
        <div className="h-4 w-48 rounded skeleton mb-8" />
        <div className="w-full h-80 rounded-pin-xl skeleton" />
      </div>
    );
  }

  if (!board) {
    return (
      <div className="pt-32 text-center">
        <h2 className="text-2xl font-bold text-pinterest-dark">Board not found or private</h2>
        <button
          onClick={() => navigate('/')}
          className="mt-4 px-6 py-2.5 bg-pinterest-red text-white font-semibold rounded-full hover:bg-pinterest-red-hover transition"
        >
          Return to Home
        </button>
      </div>
    );
  }

  return (
    <div className="pt-24 pb-24 max-w-[2000px] mx-auto min-h-screen px-4">
      {/* Board Header */}
      <div className="flex flex-col items-center text-center max-w-lg mx-auto mb-10">
        <div className="flex items-center gap-2 mb-2">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-pinterest-dark">
            {board.name}
          </h1>
          {board.is_private === 1 && (
            <span title="Secret board" className="text-pinterest-gray-500">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
              </svg>
            </span>
          )}
        </div>

        {board.description && (
          <p className="text-sm text-pinterest-gray-600 mb-3">{board.description}</p>
        )}

        {board.owner && (
          <Link to={`/user/${board.owner.id}`} className="flex items-center gap-2 mb-4 group">
            <img
              src={board.owner.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${board.owner.id}`}
              alt={board.owner.name}
              className="w-7 h-7 rounded-full bg-pinterest-gray-200"
            />
            <span className="text-xs font-semibold text-pinterest-gray-600 group-hover:underline">
              {board.owner.name}
            </span>
          </Link>
        )}

        <div className="text-xs font-semibold text-pinterest-gray-500 mb-6">
          {pins.length} {pins.length === 1 ? 'Pin' : 'Pins'}
        </div>

        {/* Owner Controls */}
        {isOwner && (
          <div className="flex gap-2">
            <button
              onClick={() => setIsEditing(true)}
              className="px-5 py-2 bg-pinterest-gray-100 hover:bg-pinterest-gray-200 text-pinterest-dark text-xs font-bold rounded-full transition"
            >
              Edit board
            </button>
            <button
              onClick={handleDeleteBoard}
              className="px-5 py-2 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold rounded-full transition"
            >
              Delete
            </button>
          </div>
        )}
      </div>

      {/* Pins in Board */}
      <MasonryGrid
        pins={pins}
        loading={false}
        onSave={(pin) => onOpenSaveModal(pin)}
      />

      {/* Edit Board Modal */}
      {isEditing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 modal-backdrop">
          <div className="bg-white rounded-pin-xl max-w-md w-full p-6 shadow-2xl modal-content">
            <h2 className="text-xl font-bold text-pinterest-dark mb-4">Edit Board</h2>
            <form onSubmit={handleUpdateBoard} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-pinterest-gray-700 mb-1">Name</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-4 py-2.5 bg-pinterest-gray-100 rounded-xl text-sm focus:bg-white"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-pinterest-gray-700 mb-1">Description</label>
                <textarea
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-2.5 bg-pinterest-gray-100 rounded-xl text-sm focus:bg-white resize-none"
                />
              </div>
              <div className="flex items-center justify-between pt-1">
                <div>
                  <p className="text-sm font-semibold text-pinterest-dark">Keep this board secret</p>
                  <p className="text-xs text-pinterest-gray-500">Only you can view this board.</p>
                </div>
                <input
                  type="checkbox"
                  checked={editPrivate}
                  onChange={(e) => setEditPrivate(e.target.checked)}
                  className="w-5 h-5 accent-pinterest-red rounded cursor-pointer"
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="flex-1 py-2.5 bg-pinterest-gray-100 hover:bg-pinterest-gray-200 text-pinterest-dark rounded-full text-sm font-semibold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-pinterest-red hover:bg-pinterest-red-hover text-white rounded-full text-sm font-semibold transition"
                >
                  Save changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
