// components/MasonryGrid.jsx — CSS-column-based masonry layout
// Uses CSS columns for true masonry without JS layout calculations.
import PinCard from './PinCard';
import SkeletonCard from './SkeletonCard';

export default function MasonryGrid({ pins, loading, onSave }) {
  if (loading && (!pins || pins.length === 0)) {
    return (
      <div className="masonry-grid px-2 sm:px-4">
        {Array.from({ length: 20 }).map((_, i) => (
          <SkeletonCard key={i} index={i} />
        ))}
      </div>
    );
  }

  if (!pins || pins.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4">
        <div className="w-16 h-16 bg-pinterest-gray-100 rounded-full flex items-center justify-center mb-4">
          <svg className="w-8 h-8 text-pinterest-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
        <p className="text-pinterest-gray-500 text-lg font-medium">No pins found</p>
        <p className="text-pinterest-gray-400 text-sm mt-1">Try adjusting your search or explore something new</p>
      </div>
    );
  }

  return (
    <div className="masonry-grid px-2 sm:px-4">
      {pins.map((pin, i) => (
        <div key={pin.id} className="animate-fade-in" style={{ animationDelay: `${Math.min(i * 50, 500)}ms` }}>
          <PinCard pin={pin} onSave={onSave} />
        </div>
      ))}
      {loading && Array.from({ length: 8 }).map((_, i) => (
        <SkeletonCard key={`skel-${i}`} index={i} />
      ))}
    </div>
  );
}
