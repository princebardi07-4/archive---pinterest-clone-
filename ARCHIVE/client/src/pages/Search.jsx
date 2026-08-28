import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { pinsAPI } from '../api';
import MasonryGrid from '../components/MasonryGrid';

const POPULAR_SEARCHES = [
  'photography',
  'minimalism',
  'architecture',
  'interior design',
  'cyberpunk',
  'food',
  'travel',
  'nature',
  'art',
  'ceramic',
];

export default function Search({ onOpenSaveModal }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') || '';

  const [inputVal, setInputVal] = useState(query);
  const [pins, setPins] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setInputVal(query);
    if (query.trim()) {
      handleSearch(query.trim());
    } else {
      setPins([]);
    }
  }, [query]);

  const handleSearch = async (searchTerm) => {
    try {
      setLoading(true);
      const data = await pinsAPI.getAll({ q: searchTerm, limit: 40 });
      setPins(data.pins || []);
    } catch (err) {
      console.error('Search failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (inputVal.trim()) {
      setSearchParams({ q: inputVal.trim() });
    }
  };

  return (
    <div className="pt-24 pb-24 max-w-[2000px] mx-auto min-h-screen px-4">
      {/* Mobile/In-page Search Header */}
      <div className="max-w-2xl mx-auto mb-8 text-center">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-pinterest-dark mb-4">
          {query ? `Results for "${query}"` : 'Explore ideas'}
        </h1>

        <form onSubmit={onSubmit} className="relative mb-6">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <svg className="w-5 h-5 text-pinterest-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            placeholder="Search for architecture, art, design..."
            className="w-full bg-pinterest-gray-100 rounded-full py-3.5 pl-12 pr-12 text-sm sm:text-base font-medium focus:bg-white focus:ring-2 focus:ring-pinterest-red/30 transition shadow-inner"
          />
          {inputVal && (
            <button
              type="button"
              onClick={() => {
                setInputVal('');
                setSearchParams({});
              }}
              className="absolute inset-y-0 right-0 pr-4 flex items-center text-pinterest-gray-400 hover:text-pinterest-dark"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </form>

        {/* Popular Tags */}
        <div className="flex flex-wrap justify-center gap-2">
          {POPULAR_SEARCHES.map((tag) => (
            <button
              key={tag}
              onClick={() => setSearchParams({ q: tag })}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold capitalize transition ${
                query.toLowerCase() === tag.toLowerCase()
                  ? 'bg-pinterest-dark text-white'
                  : 'bg-pinterest-gray-100 hover:bg-pinterest-gray-200 text-pinterest-dark'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* Search Results */}
      {query.trim() ? (
        <MasonryGrid
          pins={pins}
          loading={loading}
          onSave={(pin) => onOpenSaveModal(pin)}
        />
      ) : (
        <div className="text-center py-16 text-pinterest-gray-400">
          <p className="text-base font-medium">Type something in the search bar to find pins, creators, and boards</p>
        </div>
      )}
    </div>
  );
}
