import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../store/useAuthStore';
import { pinsAPI, boardsAPI } from '../api';

export default function CreatePin() {
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [link, setLink] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [boardId, setBoardId] = useState('');
  const [boards, setBoards] = useState([]);
  
  const [isCreatingBoard, setIsCreatingBoard] = useState(false);
  const [newBoardName, setNewBoardName] = useState('');
  
  const [isDragging, setIsDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchBoards();
  }, [user]);

  const fetchBoards = async () => {
    try {
      const data = await boardsAPI.getAll({ owner_id: user.id });
      setBoards(data);
      if (data.length > 0) {
        setBoardId(data[0].id.toString());
      }
    } catch (err) {
      console.error('Failed to load boards:', err);
    }
  };

  const handleFileChange = (file) => {
    if (file && file.type.startsWith('image/')) {
      setImageFile(file);
      setImageUrlInput('');
      const reader = new FileReader();
      reader.onload = (e) => setImagePreview(e.target.result);
      reader.readAsDataURL(file);
    }
  };

  const handleUrlChange = (url) => {
    setImageUrlInput(url);
    setImageFile(null);
    setImagePreview(url);
  };

  const handleCreateBoardInline = async (e) => {
    e.preventDefault();
    if (!newBoardName.trim()) return;
    try {
      const newBoard = await boardsAPI.create({ name: newBoardName.trim() });
      setBoards((prev) => [newBoard, ...prev]);
      setBoardId(newBoard.id.toString());
      setNewBoardName('');
      setIsCreatingBoard(false);
    } catch (err) {
      setError(err.message || 'Failed to create board');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!imageFile && !imageUrlInput.trim()) {
      setError('Please upload an image or provide an image URL');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const tagsArray = tagsInput
        .split(',')
        .map((t) => t.trim().toLowerCase().replace('#', ''))
        .filter((t) => t.length > 0);

      const formData = new FormData();
      if (imageFile) {
        formData.append('image', imageFile);
      } else {
        formData.append('image_url', imageUrlInput.trim());
      }
      formData.append('title', title.trim());
      formData.append('description', description.trim());
      formData.append('link', link.trim());
      if (boardId) formData.append('board_id', boardId);
      formData.append('tags', JSON.stringify(tagsArray));

      const newPin = await pinsAPI.create(formData);
      navigate(`/pin/${newPin.id}`);
    } catch (err) {
      setError(err.message || 'Failed to create pin');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-24 pb-24 px-4 max-w-4xl mx-auto min-h-screen">
      <div className="bg-white rounded-pin-xl shadow-xl border border-pinterest-gray-100 p-6 sm:p-10">
        <div className="flex items-center justify-between pb-6 mb-6 border-b border-pinterest-gray-100">
          <h1 className="text-2xl font-extrabold text-pinterest-dark">Create Pin</h1>
          <button
            onClick={handleSubmit}
            disabled={loading || (!imageFile && !imageUrlInput.trim())}
            className="px-6 py-2.5 bg-pinterest-red hover:bg-pinterest-red-hover disabled:opacity-50 text-white font-bold text-sm rounded-full transition shadow-sm"
          >
            {loading ? 'Publishing...' : 'Publish'}
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 text-red-600 text-sm rounded-2xl font-medium">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Left Column: Image Upload Area */}
          <div className="space-y-4">
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                if (e.dataTransfer.files?.[0]) handleFileChange(e.dataTransfer.files[0]);
              }}
              className={`relative h-[380px] sm:h-[450px] border-2 border-dashed rounded-pin flex flex-col items-center justify-center p-6 text-center cursor-pointer transition-all overflow-hidden ${
                isDragging ? 'border-pinterest-red bg-red-50/50' : 'border-pinterest-gray-300 hover:border-pinterest-gray-400 bg-pinterest-gray-50'
              }`}
            >
              {imagePreview ? (
                <div className="relative w-full h-full flex items-center justify-center">
                  <img
                    src={imagePreview}
                    alt="Pin preview"
                    className="max-h-full max-w-full object-contain rounded-lg"
                    onError={() => {
                      if (imageUrlInput) setError('Unable to load image from provided URL');
                    }}
                  />
                  <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-3 py-1.5 rounded-full backdrop-blur-sm">
                    Click or drop to replace
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center space-y-3">
                  <div className="w-14 h-14 bg-pinterest-gray-200 rounded-full flex items-center justify-center text-pinterest-gray-600">
                    <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-pinterest-dark">Choose a file or drag and drop it here</p>
                    <p className="text-xs text-pinterest-gray-400 mt-1">High quality .jpg, .png, .webp (under 10MB)</p>
                  </div>
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handleFileChange(e.target.files[0])}
              />
            </div>

            {/* Alternative: Image URL */}
            <div className="pt-2">
              <label className="block text-xs font-semibold text-pinterest-gray-500 uppercase tracking-wider mb-1">
                Or paste an Image URL
              </label>
              <input
                type="url"
                placeholder="https://images.unsplash.com/photo-..."
                value={imageUrlInput}
                onChange={(e) => handleUrlChange(e.target.value)}
                className="w-full px-4 py-2.5 bg-pinterest-gray-100 rounded-xl text-xs sm:text-sm focus:bg-white"
              />
            </div>
          </div>

          {/* Right Column: Pin Metadata */}
          <div className="space-y-6">
            {/* Board Selection */}
            <div>
              <label className="block text-xs font-semibold text-pinterest-gray-700 uppercase tracking-wider mb-2">
                Board
              </label>
              {isCreatingBoard ? (
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="New board name"
                    value={newBoardName}
                    onChange={(e) => setNewBoardName(e.target.value)}
                    className="flex-1 px-4 py-2.5 bg-pinterest-gray-100 rounded-xl text-sm focus:bg-white"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={handleCreateBoardInline}
                    className="px-4 py-2 bg-pinterest-red text-white text-xs font-bold rounded-xl hover:bg-pinterest-red-hover transition"
                  >
                    Add
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsCreatingBoard(false)}
                    className="px-3 py-2 bg-pinterest-gray-100 text-pinterest-dark text-xs font-semibold rounded-xl hover:bg-pinterest-gray-200 transition"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <select
                    value={boardId}
                    onChange={(e) => setBoardId(e.target.value)}
                    className="flex-1 px-4 py-3 bg-pinterest-gray-100 rounded-xl text-sm font-medium text-pinterest-dark cursor-pointer focus:bg-white"
                  >
                    <option value="">No board selected</option>
                    {boards.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name} {b.is_private === 1 ? '🔒' : ''}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => setIsCreatingBoard(true)}
                    className="px-4 py-3 bg-pinterest-gray-100 hover:bg-pinterest-gray-200 text-pinterest-dark text-xs font-bold rounded-xl transition shrink-0"
                    title="Create Board"
                  >
                    + New
                  </button>
                </div>
              )}
            </div>

            {/* Title */}
            <div>
              <label className="block text-xs font-semibold text-pinterest-gray-700 uppercase tracking-wider mb-1">
                Title
              </label>
              <input
                type="text"
                placeholder="Add a title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-3 bg-pinterest-gray-100 rounded-xl text-sm font-semibold focus:bg-white"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-semibold text-pinterest-gray-700 uppercase tracking-wider mb-1">
                Description
              </label>
              <textarea
                placeholder="What is your Pin about? Add details or notes"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                className="w-full px-4 py-3 bg-pinterest-gray-100 rounded-xl text-sm focus:bg-white resize-none"
              />
            </div>

            {/* Link */}
            <div>
              <label className="block text-xs font-semibold text-pinterest-gray-700 uppercase tracking-wider mb-1">
                Destination Link
              </label>
              <input
                type="url"
                placeholder="https://yourwebsite.com"
                value={link}
                onChange={(e) => setLink(e.target.value)}
                className="w-full px-4 py-3 bg-pinterest-gray-100 rounded-xl text-sm focus:bg-white"
              />
            </div>

            {/* Tags */}
            <div>
              <label className="block text-xs font-semibold text-pinterest-gray-700 uppercase tracking-wider mb-1">
                Tagged Topics (comma separated)
              </label>
              <input
                type="text"
                placeholder="e.g. interior, scandinavian, minimal"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                className="w-full px-4 py-3 bg-pinterest-gray-100 rounded-xl text-sm focus:bg-white"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
