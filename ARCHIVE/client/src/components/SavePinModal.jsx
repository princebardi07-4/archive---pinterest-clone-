import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../store/useAuthStore';
import { boardsAPI, pinsAPI } from '../api';
import { ArchiveIcon } from './Logo';

export default function SavePinModal({ pin, isOpen, onClose, onSaved }) {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [boards, setBoards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingBoardId, setSavingBoardId] = useState(null);
  const [showNewBoardForm, setShowNewBoardForm] = useState(false);
  const [newBoardName, setNewBoardName] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen && user) {
      fetchUserBoards();
    }
  }, [isOpen, user]);

  const fetchUserBoards = async () => {
    try {
      setLoading(true);
      const data = await boardsAPI.getAll({ owner_id: user.id });
      setBoards(data);
    } catch (err) {
      console.error('Failed to load boards:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !pin) return null;

  if (!user) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 modal-backdrop">
        <div className="bg-white rounded-pin-xl p-6 max-w-sm w-full text-center modal-content shadow-2xl">
          <div className="mb-4 flex justify-center">
            <ArchiveIcon size={48} className="drop-shadow-sm" />
          </div>
          <h3 className="text-xl font-bold text-pinterest-dark mb-2">Log in to save Pins</h3>
          <p className="text-sm text-pinterest-gray-500 mb-6">
            Join ARCHIVE to organize and save inspiration to your personal boards.
          </p>
          <div className="space-y-2">
            <button
              onClick={() => { onClose(); navigate('/login'); }}
              className="w-full py-3 bg-pinterest-red text-white font-semibold rounded-full hover:bg-pinterest-red-hover transition"
            >
              Log in
            </button>
            <button
              onClick={onClose}
              className="w-full py-2.5 text-pinterest-gray-600 font-medium hover:bg-pinterest-gray-100 rounded-full transition"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleSaveToBoard = async (boardId) => {
    try {
      setSavingBoardId(boardId);
      setError('');
      await pinsAPI.save(pin.id, boardId);
      onSaved?.(boardId);
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save pin');
    } finally {
      setSavingBoardId(null);
    }
  };

  const handleCreateBoard = async (e) => {
    e.preventDefault();
    if (!newBoardName.trim()) return;
    try {
      setLoading(true);
      setError('');
      const newBoard = await boardsAPI.create({
        name: newBoardName.trim(),
        is_private: isPrivate
      });
      await pinsAPI.save(pin.id, newBoard.id);
      onSaved?.(newBoard.id);
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to create board');
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 modal-backdrop">
      <div className="bg-white rounded-pin-xl max-w-md w-full overflow-hidden shadow-2xl modal-content flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-pinterest-gray-100">
          <h2 className="text-lg font-bold text-pinterest-dark">Save to board</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-pinterest-gray-100 text-pinterest-gray-500 hover:text-pinterest-dark transition"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Pin preview snippet */}
        <div className="flex items-center gap-3 p-4 bg-pinterest-gray-50 border-b border-pinterest-gray-100">
          <img
            src={pin.image_url}
            alt={pin.title || 'Pin thumbnail'}
            className="w-14 h-14 rounded-lg object-cover bg-pinterest-gray-200 shrink-0"
          />
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-sm text-pinterest-dark truncate">{pin.title || 'Untitled Pin'}</h4>
            <p className="text-xs text-pinterest-gray-500 truncate">by {pin.owner?.name || 'Creator'}</p>
          </div>
        </div>

        {error && (
          <div className="mx-4 mt-3 p-3 bg-red-50 text-red-600 text-xs rounded-xl font-medium">
            {error}
          </div>
        )}

        {/* Board List / Create form */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {loading ? (
            <div className="space-y-3 py-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center justify-between p-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg skeleton" />
                    <div className="h-4 w-32 rounded skeleton" />
                  </div>
                  <div className="w-16 h-8 rounded-full skeleton" />
                </div>
              ))}
            </div>
          ) : showNewBoardForm ? (
            <form onSubmit={handleCreateBoard} className="space-y-4 py-2">
              <div>
                <label className="block text-xs font-semibold text-pinterest-gray-700 mb-1">Board Name</label>
                <input
                  type="text"
                  placeholder='e.g., "Architecture Inspiration"'
                  value={newBoardName}
                  onChange={(e) => setNewBoardName(e.target.value)}
                  className="w-full px-4 py-2.5 bg-pinterest-gray-100 rounded-xl text-sm focus:bg-white"
                  autoFocus
                  required
                />
              </div>

              <div className="flex items-center justify-between pt-1">
                <div>
                  <p className="text-sm font-semibold text-pinterest-dark">Keep this board secret</p>
                  <p className="text-xs text-pinterest-gray-500">Only you can see this board.</p>
                </div>
                <input
                  type="checkbox"
                  checked={isPrivate}
                  onChange={(e) => setIsPrivate(e.target.checked)}
                  className="w-5 h-5 accent-pinterest-red rounded cursor-pointer"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewBoardForm(false)}
                  className="flex-1 py-2.5 bg-pinterest-gray-100 hover:bg-pinterest-gray-200 text-pinterest-dark rounded-full text-sm font-semibold transition"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={!newBoardName.trim()}
                  className="flex-1 py-2.5 bg-pinterest-red hover:bg-pinterest-red-hover disabled:opacity-50 text-white rounded-full text-sm font-semibold transition"
                >
                  Create & Save
                </button>
              </div>
            </form>
          ) : (
            <>
              <p className="text-xs font-semibold text-pinterest-gray-500 uppercase tracking-wider mb-2">All Boards</p>
              {boards.map((board) => (
                <div
                  key={board.id}
                  className="flex items-center justify-between p-2 rounded-xl hover:bg-pinterest-gray-100 transition group"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1 mr-2">
                    {board.coverImage ? (
                      <img
                        src={board.coverImage}
                        alt={board.name}
                        className="w-11 h-11 rounded-lg object-cover bg-pinterest-gray-200 shrink-0"
                      />
                    ) : (
                      <div className="w-11 h-11 rounded-lg bg-pinterest-gray-200 flex items-center justify-center text-pinterest-gray-400 shrink-0">
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14z" />
                        </svg>
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-sm text-pinterest-dark truncate">{board.name}</span>
                        {board.is_private === 1 && (
                          <svg className="w-3.5 h-3.5 text-pinterest-gray-400 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                          </svg>
                        )}
                      </div>
                      <span className="text-xs text-pinterest-gray-500">{board.pinCount || 0} pins</span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleSaveToBoard(board.id)}
                    disabled={savingBoardId === board.id}
                    className="px-4 py-2 bg-pinterest-red text-white text-xs font-bold rounded-full hover:bg-pinterest-red-hover transition shadow-sm shrink-0"
                  >
                    {savingBoardId === board.id ? 'Saving...' : 'Save'}
                  </button>
                </div>
              ))}
            </>
          )}
        </div>

        {/* Footer: Create new board shortcut */}
        {!showNewBoardForm && (
          <div className="p-3 border-t border-pinterest-gray-100 bg-pinterest-gray-50/50">
            <button
              onClick={() => setShowNewBoardForm(true)}
              className="flex items-center justify-center gap-2 w-full py-2.5 bg-white border border-pinterest-gray-200 hover:bg-pinterest-gray-100 text-pinterest-dark font-semibold text-sm rounded-full transition shadow-sm"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Create new board
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
