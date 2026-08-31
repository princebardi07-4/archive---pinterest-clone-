// components/PinCard.jsx — Individual pin card for the masonry grid
// Shows image, title, owner info, and hover overlay with save button.
import { useState } from 'react';
import { Link } from 'react-router-dom';

export default function PinCard({ pin, onSave }) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  // Calculate aspect ratio for the skeleton placeholder
  const aspectRatio = pin.height && pin.width ? (pin.height / pin.width) * 100 : 125;

  return (
    <div
      className="masonry-item"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="pin-card relative rounded-pin overflow-hidden cursor-pointer group">
        {/* Image with skeleton loader */}
        <Link to={`/pin/${pin.id}`}>
          <div
            className="relative w-full overflow-hidden rounded-pin bg-pinterest-gray-100"
            style={{ paddingBottom: `${Math.min(aspectRatio, 200)}%` }}
          >
            {!imageLoaded && (
              <div className="absolute inset-0 skeleton rounded-pin" />
            )}
            <img
              src={pin.image_url}
              alt={pin.title || 'Pin'}
              className={`absolute inset-0 w-full h-full object-cover rounded-pin transition-opacity duration-400 ${
                imageLoaded ? 'opacity-100' : 'opacity-0'
              }`}
              loading="lazy"
              onLoad={() => setImageLoaded(true)}
              onError={(e) => {
                if (!e.target.dataset.failed) {
                  e.target.dataset.failed = 'true';
                  e.target.src = 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80';
                }
                setImageLoaded(true);
              }}
            />
          </div>
        </Link>

        {/* Hover overlay */}
        <div className={`pin-overlay absolute inset-0 bg-black/40 rounded-pin flex flex-col justify-between p-3 pointer-events-none ${isHovered ? 'opacity-100' : ''}`}>
          {/* Top row: Save button */}
          <div className="flex justify-end pointer-events-auto">
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onSave?.(pin);
              }}
              className={`px-4 py-2 rounded-full text-sm font-bold transition-all ${
                pin.savedByUser
                  ? 'bg-pinterest-dark text-white'
                  : 'bg-pinterest-red text-white hover:bg-pinterest-red-hover'
              }`}
            >
              {pin.savedByUser ? 'Saved' : 'Save'}
            </button>
          </div>

          {/* Bottom row: link + options */}
          <div className="flex items-center justify-between pointer-events-auto">
            {pin.link && (
              <a
                href={pin.link}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="flex items-center gap-1 bg-white/90 backdrop-blur-sm text-pinterest-dark text-xs font-semibold px-3 py-1.5 rounded-full max-w-[70%] truncate hover:bg-white transition-colors"
              >
                <svg className="w-3 h-3 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                </svg>
                <span className="truncate">{new URL(pin.link).hostname.replace('www.', '')}</span>
              </a>
            )}
            <div className="flex gap-1 ml-auto">
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  navigator.clipboard?.writeText(window.location.origin + `/pin/${pin.id}`);
                }}
                className="w-8 h-8 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white transition-colors"
                title="Share"
              >
                <svg className="w-4 h-4 text-pinterest-dark" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
              </button>
              <button
                className="w-8 h-8 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white transition-colors"
                title="More options"
              >
                <svg className="w-4 h-4 text-pinterest-dark" fill="currentColor" viewBox="0 0 24 24">
                  <circle cx="12" cy="5" r="1.5" />
                  <circle cx="12" cy="12" r="1.5" />
                  <circle cx="12" cy="19" r="1.5" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Pin info below image */}
      <div className="mt-1.5 px-1">
        {pin.title && (
          <Link to={`/pin/${pin.id}`}>
            <h3 className="text-sm font-semibold text-pinterest-dark line-clamp-2 hover:underline">
              {pin.title}
            </h3>
          </Link>
        )}
        {pin.owner && (
          <Link to={`/user/${pin.owner.id}`} className="flex items-center gap-1.5 mt-1.5 group/owner">
            <img
              src={pin.owner.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${pin.owner.id}`}
              alt={pin.owner.name}
              className="w-6 h-6 rounded-full bg-pinterest-gray-200"
            />
            <span className="text-xs text-pinterest-gray-600 group-hover/owner:underline font-medium truncate">
              {pin.owner.name}
            </span>
          </Link>
        )}
      </div>
    </div>
  );
}
