export function ProductGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="animate-pulse">
          <div className="aspect-[4/5] w-full rounded-2xl bg-surface" />
          <div className="mt-3.5 h-3 w-20 rounded bg-surface" />
          <div className="mt-2 h-5 w-3/4 rounded bg-surface" />
          <div className="mt-2 h-4 w-16 rounded bg-surface" />
        </div>
      ))}
    </div>
  );
}
