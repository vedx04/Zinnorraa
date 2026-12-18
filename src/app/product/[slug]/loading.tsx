export default function ProductLoading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="aspect-[4/5] animate-pulse rounded-2xl bg-surface lg:col-span-6" />
        <div className="space-y-4 lg:col-span-6">
          <div className="h-4 w-24 animate-pulse rounded bg-surface" />
          <div className="h-10 w-3/4 animate-pulse rounded bg-surface" />
          <div className="h-7 w-28 animate-pulse rounded bg-surface" />
          <div className="h-32 w-full animate-pulse rounded bg-surface" />
        </div>
      </div>
    </div>
  );
}
