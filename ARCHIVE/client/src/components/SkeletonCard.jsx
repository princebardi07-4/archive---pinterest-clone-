export default function SkeletonCard({ index = 0 }) {
  // Generate random heights for natural masonry feel during skeleton loading
  const heights = [240, 320, 200, 380, 280, 340, 220, 300];
  const height = heights[index % heights.length];

  return (
    <div className="masonry-item mb-4">
      <div
        className="w-full rounded-pin skeleton"
        style={{ height: `${height}px` }}
      />
      <div className="mt-2.5 px-1 space-y-2">
        <div className="h-4 w-3/4 rounded-md skeleton" />
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded-full skeleton" />
          <div className="h-3 w-1/3 rounded-md skeleton" />
        </div>
      </div>
    </div>
  );
}
