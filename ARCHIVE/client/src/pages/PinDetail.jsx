import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { pinsAPI, usersAPI } from '../api';
import useAuthStore from '../store/useAuthStore';
import MasonryGrid from '../components/MasonryGrid';

export default function PinDetail({ onOpenSaveModal }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const [pin, setPin] = useState(null);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);

  useEffect(() => {
    fetchPinDetail();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  const fetchPinDetail = async () => {
    try {
      setLoading(true);
      const data = await pinsAPI.getById(id);
      setPin(data);

      if (user && data.owner?.id && user.id !== data.owner.id) {
        try {
          const ownerData = await usersAPI.getById(data.owner.id);
          setIsFollowing(ownerData.isFollowing);
        } catch {
          // ignore
        }
      }
    } catch (err) {
      console.error('Failed to fetch pin:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    if (!commentText.trim()) return;

    try {
      setSubmittingComment(true);
      const newComment = await pinsAPI.addComment(pin.id, commentText.trim());
      setPin((prev) => ({
        ...prev,
        comments: [newComment, ...(prev.comments || [])],
        commentCount: (prev.commentCount || 0) + 1,
      }));
      setCommentText('');
    } catch (err) {
      console.error('Failed to post comment:', err);
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleFollowToggle = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (!pin?.owner?.id || pin.owner.id === user.id) return;

    try {
      setFollowLoading(true);
      if (isFollowing) {
        await usersAPI.unfollow(pin.owner.id);
        setIsFollowing(false);
      } else {
        await usersAPI.follow(pin.owner.id);
        setIsFollowing(true);
      }
    } catch (err) {
      console.error('Failed to toggle follow:', err);
    } finally {
      setFollowLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="pt-24 pb-20 px-4 max-w-4xl mx-auto flex flex-col items-center">
        <div className="w-full bg-white rounded-pin-xl shadow-lg overflow-hidden flex flex-col md:flex-row">
          <div className="md:w-1/2 h-[500px] skeleton" />
          <div className="md:w-1/2 p-8 space-y-4">
            <div className="h-6 w-3/4 rounded skeleton" />
            <div className="h-4 w-full rounded skeleton" />
            <div className="h-4 w-2/3 rounded skeleton" />
            <div className="h-12 w-full rounded-full skeleton mt-8" />
          </div>
        </div>
      </div>
    );
  }

  if (!pin) {
    return (
      <div className="pt-32 text-center">
        <h2 className="text-2xl font-bold text-pinterest-dark">Pin not found</h2>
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
    <div className="pt-20 pb-24 px-3 sm:px-6 max-w-6xl mx-auto min-h-screen">
      {/* Back button */}
      <button
        onClick={() => navigate(-1)}
        className="mb-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-full hover:bg-pinterest-gray-100 font-semibold text-sm text-pinterest-dark transition"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
        </svg>
        Back
      </button>

      {/* Main Pin Card Container */}
      <div className="bg-white rounded-pin-xl shadow-2xl overflow-hidden border border-pinterest-gray-100 flex flex-col md:flex-row">
        {/* Left: Big Image */}
        <div className="md:w-1/2 bg-black/5 flex items-center justify-center p-4 sm:p-6">
          <img
            src={pin.image_url}
            alt={pin.title || 'Pin image'}
            className="w-full max-h-[75vh] object-contain rounded-pin shadow-sm"
            onError={(e) => {
              if (!e.target.dataset.failed) {
                e.target.dataset.failed = 'true';
                e.target.src = 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80';
              }
            }}
          />
        </div>

        {/* Right: Details, Creator, Save, Comments */}
        <div className="md:w-1/2 p-6 sm:p-8 flex flex-col justify-between">
          <div>
            {/* Top Action Bar */}
            <div className="flex items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyLink}
                  className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-pinterest-gray-100 text-pinterest-dark transition relative"
                  title="Copy link"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                  </svg>
                  {copiedLink && (
                    <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 bg-pinterest-dark text-white text-xs py-1 px-2.5 rounded-full whitespace-nowrap">
                      Link copied!
                    </span>
                  )}
                </button>
                {pin.link && (
                  <a
                    href={pin.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-pinterest-gray-100 hover:bg-pinterest-gray-200 text-pinterest-dark text-xs font-bold rounded-full transition truncate max-w-[180px]"
                  >
                    <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                    <span className="truncate">{new URL(pin.link).hostname.replace('www.', '')}</span>
                  </a>
                )}
              </div>

              <button
                onClick={() => onOpenSaveModal(pin)}
                className={`px-6 py-3 rounded-full text-sm font-bold shadow transition-all ${
                  pin.savedByUser
                    ? 'bg-pinterest-dark text-white hover:bg-black'
                    : 'bg-pinterest-red text-white hover:bg-pinterest-red-hover'
                }`}
              >
                {pin.savedByUser ? 'Saved' : 'Save'}
              </button>
            </div>

            {/* Title & Description */}
            {pin.title && (
              <h1 className="text-2xl sm:text-3xl font-extrabold text-pinterest-dark mb-3 tracking-tight">
                {pin.title}
              </h1>
            )}
            {pin.description && (
              <p className="text-sm text-pinterest-gray-600 mb-6 leading-relaxed whitespace-pre-line">
                {pin.description}
              </p>
            )}

            {/* Tags */}
            {pin.tags && pin.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-6">
                {pin.tags.map((tag) => (
                  <Link
                    key={tag}
                    to={`/search?q=${encodeURIComponent(tag)}`}
                    className="px-3 py-1 bg-pinterest-gray-100 hover:bg-pinterest-gray-200 text-pinterest-dark text-xs font-semibold rounded-full transition"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            )}

            {/* Creator Profile */}
            {pin.owner && (
              <div className="flex items-center justify-between py-4 border-y border-pinterest-gray-100 mb-6">
                <Link to={`/user/${pin.owner.id}`} className="flex items-center gap-3 group">
                  <img
                    src={pin.owner.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${pin.owner.id}`}
                    alt={pin.owner.name}
                    className="w-12 h-12 rounded-full object-cover bg-pinterest-gray-200 group-hover:opacity-90 transition"
                  />
                  <div>
                    <h3 className="font-bold text-sm text-pinterest-dark group-hover:underline">
                      {pin.owner.name}
                    </h3>
                    <p className="text-xs text-pinterest-gray-500">Creator</p>
                  </div>
                </Link>

                {(!user || user.id !== pin.owner.id) && (
                  <button
                    onClick={handleFollowToggle}
                    disabled={followLoading}
                    className={`px-4 py-2 rounded-full text-xs font-bold transition ${
                      isFollowing
                        ? 'bg-pinterest-dark text-white hover:bg-black'
                        : 'bg-pinterest-gray-100 text-pinterest-dark hover:bg-pinterest-gray-200'
                    }`}
                  >
                    {isFollowing ? 'Following' : 'Follow'}
                  </button>
                )}
              </div>
            )}

            {/* Comments List */}
            <div className="space-y-4">
              <h4 className="font-bold text-sm text-pinterest-dark">
                Comments ({pin.comments?.length || 0})
              </h4>
              <div className="max-h-56 overflow-y-auto space-y-3 pr-2">
                {pin.comments && pin.comments.length > 0 ? (
                  pin.comments.map((comment) => (
                    <div key={comment.id} className="flex gap-2.5 items-start text-xs">
                      <img
                        src={comment.user_avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${comment.user_id}`}
                        alt={comment.user_name}
                        className="w-7 h-7 rounded-full bg-pinterest-gray-200 shrink-0"
                      />
                      <div className="bg-pinterest-gray-100 rounded-2xl px-3.5 py-2 flex-1">
                        <span className="font-bold text-pinterest-dark mr-2">{comment.user_name}</span>
                        <span className="text-pinterest-gray-700">{comment.text}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-pinterest-gray-400 italic">No comments yet. Be the first to share your thoughts!</p>
                )}
              </div>
            </div>
          </div>

          {/* Add Comment Input */}
          <form onSubmit={handleCommentSubmit} className="mt-6 pt-4 border-t border-pinterest-gray-100">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder={user ? "Add a comment..." : "Log in to add a comment"}
                disabled={!user || submittingComment}
                className="flex-1 bg-pinterest-gray-100 rounded-full px-4 py-2.5 text-xs text-pinterest-dark focus:bg-white transition"
              />
              <button
                type="submit"
                disabled={!user || !commentText.trim() || submittingComment}
                className="w-9 h-9 rounded-full bg-pinterest-red disabled:opacity-30 text-white flex items-center justify-center hover:bg-pinterest-red-hover transition shrink-0"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                </svg>
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Related Pins Section */}
      {pin.relatedPins && pin.relatedPins.length > 0 && (
        <div className="mt-16">
          <h2 className="text-xl font-bold text-pinterest-dark text-center mb-8">
            More to explore
          </h2>
          <MasonryGrid
            pins={pin.relatedPins}
            loading={false}
            onSave={(p) => onOpenSaveModal(p)}
          />
        </div>
      )}
    </div>
  );
}
