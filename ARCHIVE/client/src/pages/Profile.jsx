import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import useAuthStore from '../store/useAuthStore';
import { usersAPI, boardsAPI } from '../api';
import MasonryGrid from '../components/MasonryGrid';

export default function Profile({ onOpenSaveModal }) {
  const { id } = useParams();
  const { user: currentUser } = useAuthStore();

  const [profile, setProfile] = useState(null);
  const [activeTab, setActiveTab] = useState('created'); // 'created' | 'saved'
  const [createdPins, setCreatedPins] = useState([]);
  const [boards, setBoards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followerCount, setFollowerCount] = useState(0);
  const [followLoading, setFollowLoading] = useState(false);
  
  // Edit Profile Modal State
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editBio, setEditBio] = useState('');
  const [editAvatar, setEditAvatar] = useState('');

  const isOwnProfile = currentUser && currentUser.id === parseInt(id);

  useEffect(() => {
    fetchProfileData();
  }, [id, currentUser]);

  const fetchProfileData = async () => {
    try {
      setLoading(true);
      const userData = await usersAPI.getById(id);
      setProfile(userData);
      setIsFollowing(userData.isFollowing);
      setFollowerCount(userData.followers || 0);
      setEditName(userData.name || '');
      setEditBio(userData.bio || '');
      setEditAvatar(userData.avatar_url || '');

      const [pinsData, boardsData] = await Promise.all([
        usersAPI.getPins(id),
        usersAPI.getBoards(id),
      ]);

      setCreatedPins(pinsData.pins || []);
      setBoards(boardsData || []);
    } catch (err) {
      console.error('Failed to fetch profile:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFollowToggle = async () => {
    if (!currentUser) return;
    try {
      setFollowLoading(true);
      if (isFollowing) {
        const res = await usersAPI.unfollow(id);
        setIsFollowing(false);
        setFollowerCount(res.followers);
      } else {
        const res = await usersAPI.follow(id);
        setIsFollowing(true);
        setFollowerCount(res.followers);
      }
    } catch (err) {
      console.error('Failed to toggle follow:', err);
    } finally {
      setFollowLoading(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      const updated = await usersAPI.updateProfile({
        name: editName,
        bio: editBio,
        avatar_url: editAvatar,
      });
      setProfile((prev) => ({ ...prev, ...updated }));
      setIsEditing(false);
    } catch (err) {
      console.error('Failed to update profile:', err);
    }
  };

  if (loading) {
    return (
      <div className="pt-28 pb-20 max-w-4xl mx-auto flex flex-col items-center px-4">
        <div className="w-28 h-28 rounded-full skeleton mb-4" />
        <div className="h-6 w-48 rounded skeleton mb-2" />
        <div className="h-4 w-64 rounded skeleton mb-8" />
        <div className="w-full h-64 rounded-pin-xl skeleton" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="pt-32 text-center">
        <h2 className="text-2xl font-bold text-pinterest-dark">User not found</h2>
      </div>
    );
  }

  return (
    <div className="pt-24 pb-24 max-w-[2000px] mx-auto min-h-screen px-4">
      {/* Profile Header */}
      <div className="flex flex-col items-center text-center max-w-lg mx-auto mb-10">
        <img
          src={profile.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${profile.id}`}
          alt={profile.name}
          className="w-28 h-28 sm:w-32 sm:h-32 rounded-full object-cover bg-pinterest-gray-200 shadow-md mb-4"
        />

        <h1 className="text-2xl sm:text-3xl font-extrabold text-pinterest-dark mb-1">
          {profile.name}
        </h1>
        <p className="text-xs text-pinterest-gray-500 font-medium mb-3">
          {profile.email}
        </p>

        {profile.bio && (
          <p className="text-sm text-pinterest-gray-700 leading-relaxed mb-4 max-w-md">
            {profile.bio}
          </p>
        )}

        {/* Stats */}
        <div className="flex items-center gap-4 text-xs font-semibold text-pinterest-gray-600 mb-6">
          <span><strong className="text-pinterest-dark">{followerCount}</strong> followers</span>
          <span>•</span>
          <span><strong className="text-pinterest-dark">{profile.following || 0}</strong> following</span>
          <span>•</span>
          <span><strong className="text-pinterest-dark">{createdPins.length}</strong> created</span>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          {isOwnProfile ? (
            <>
              <button
                onClick={() => setIsEditing(true)}
                className="px-5 py-2.5 bg-pinterest-gray-100 hover:bg-pinterest-gray-200 text-pinterest-dark font-semibold text-sm rounded-full transition shadow-sm"
              >
                Edit profile
              </button>
              <Link
                to="/create"
                className="px-5 py-2.5 bg-pinterest-red hover:bg-pinterest-red-hover text-white font-semibold text-sm rounded-full transition shadow-sm"
              >
                + Create Pin
              </Link>
            </>
          ) : (
            currentUser && (
              <button
                onClick={handleFollowToggle}
                disabled={followLoading}
                className={`px-6 py-2.5 font-bold text-sm rounded-full transition shadow-sm ${
                  isFollowing
                    ? 'bg-pinterest-dark text-white hover:bg-black'
                    : 'bg-pinterest-red text-white hover:bg-pinterest-red-hover'
                }`}
              >
                {isFollowing ? 'Following' : 'Follow'}
              </button>
            )
          )}
        </div>
      </div>

      {/* Tabs: Created vs Saved (Boards) */}
      <div className="flex justify-center border-b border-pinterest-gray-200 mb-8">
        <button
          onClick={() => setActiveTab('created')}
          className={`px-6 py-3 font-bold text-sm transition-all border-b-2 ${
            activeTab === 'created'
              ? 'border-pinterest-dark text-pinterest-dark'
              : 'border-transparent text-pinterest-gray-500 hover:text-pinterest-dark'
          }`}
        >
          Created ({createdPins.length})
        </button>
        <button
          onClick={() => setActiveTab('saved')}
          className={`px-6 py-3 font-bold text-sm transition-all border-b-2 ${
            activeTab === 'saved'
              ? 'border-pinterest-dark text-pinterest-dark'
              : 'border-transparent text-pinterest-gray-500 hover:text-pinterest-dark'
          }`}
        >
          Saved Boards ({boards.length})
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'created' ? (
        <MasonryGrid
          pins={createdPins}
          loading={false}
          onSave={(pin) => onOpenSaveModal(pin)}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
          {boards.map((board) => (
            <Link
              key={board.id}
              to={`/board/${board.id}`}
              className="group block bg-white rounded-pin-lg overflow-hidden border border-pinterest-gray-100 hover:shadow-xl transition-all duration-300"
            >
              <div className="h-44 bg-pinterest-gray-100 overflow-hidden relative">
                {board.coverImage ? (
                  <img
                    src={board.coverImage}
                    alt={board.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-pinterest-gray-400">
                    <svg className="w-10 h-10" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14z" />
                    </svg>
                  </div>
                )}
                {board.is_private === 1 && (
                  <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-sm text-white p-1.5 rounded-full">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                )}
              </div>
              <div className="p-4">
                <h3 className="font-bold text-base text-pinterest-dark group-hover:text-pinterest-red transition">
                  {board.name}
                </h3>
                <p className="text-xs text-pinterest-gray-500 mt-1 font-medium">
                  {board.pinCount || 0} pins
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Edit Profile Modal */}
      {isEditing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 modal-backdrop">
          <div className="bg-white rounded-pin-xl max-w-md w-full p-6 shadow-2xl modal-content">
            <h2 className="text-xl font-bold text-pinterest-dark mb-4">Edit Profile</h2>
            <form onSubmit={handleSaveProfile} className="space-y-4">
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
                <label className="block text-xs font-semibold text-pinterest-gray-700 mb-1">Bio</label>
                <textarea
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-2.5 bg-pinterest-gray-100 rounded-xl text-sm focus:bg-white resize-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-pinterest-gray-700 mb-1">Avatar URL</label>
                <input
                  type="url"
                  value={editAvatar}
                  onChange={(e) => setEditAvatar(e.target.value)}
                  placeholder="https://api.dicebear.com/..."
                  className="w-full px-4 py-2.5 bg-pinterest-gray-100 rounded-xl text-sm focus:bg-white"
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
