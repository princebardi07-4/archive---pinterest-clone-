import { useState, useEffect } from 'react';
import { pinsAPI } from '../api';
import MasonryGrid from '../components/MasonryGrid';

const POPULAR_TAGS = [
  'All',
  'photography',
  'architecture',
  'interior',
  'minimal',
  'art',
  'design',
  'food',
  'nature',
  'travel'
];

export default function Home({ onOpenSaveModal }) {
  const [pins, setPins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [activeTag, setActiveTag] = useState('All');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    fetchPins(1, activeTag, true);
  }, [activeTag]);

  const fetchPins = async (pageNum, tag, reset = false) => {
    try {
      if (reset) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      const params = { page: pageNum, limit: 20 };
      if (tag && tag !== 'All') {
        params.tag = tag;
      }

      const data = await pinsAPI.getAll(params);
      
      if (reset) {
        setPins(data.pins);
      } else {
        setPins((prev) => [...prev, ...data.pins]);
      }

      setHasMore(data.pagination.hasMore);
      setPage(pageNum);
    } catch (err) {
      console.error('Failed to fetch pins:', err);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const handleLoadMore = () => {
    if (!loadingMore && hasMore) {
      fetchPins(page + 1, activeTag, false);
    }
  };

  return (
    <div className="pt-20 pb-20 max-w-[2000px] mx-auto min-h-screen">
      {/* Category Pills Header */}
      <div className="px-4 mb-6 flex items-center gap-2 overflow-x-auto hide-scrollbar pb-2">
        {POPULAR_TAGS.map((tag) => {
          const isSelected = activeTag === tag;
          return (
            <button
              key={tag}
              onClick={() => {
                if (activeTag !== tag) {
                  setActiveTag(tag);
                }
              }}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold capitalize whitespace-nowrap transition-all duration-200 ${
                isSelected
                  ? 'bg-pinterest-dark text-white shadow-sm'
                  : 'bg-pinterest-gray-100 text-pinterest-dark hover:bg-pinterest-gray-200'
              }`}
            >
              {tag}
            </button>
          );
        })}
      </div>

      {/* Masonry Feed */}
      <MasonryGrid
        pins={pins}
        loading={loading}
        onSave={(pin) => onOpenSaveModal(pin)}
      />

      {/* Load More Button / Indicator */}
      {!loading && hasMore && (
        <div className="flex justify-center mt-10 mb-8">
          <button
            onClick={handleLoadMore}
            disabled={loadingMore}
            className="px-8 py-3 bg-pinterest-gray-100 hover:bg-pinterest-gray-200 text-pinterest-dark font-semibold text-sm rounded-full transition shadow-sm disabled:opacity-50"
          >
            {loadingMore ? 'Loading more pins...' : 'Load more'}
          </button>
        </div>
      )}
    </div>
  );
}
