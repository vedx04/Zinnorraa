export default function ProductLoading() {
  return (
    <div className="container-page grid gap-8 py-10 lg:grid-cols-2 lg:gap-14">
      <div className="skeleton mx-auto aspect-[4/5] w-full max-w-lg lg:max-w-none" />
      <div className="space-y-4">
        <div className="skeleton h-10 w-3/4" />
        <div className="skeleton h-7 w-28" />
        <div className="skeleton h-32" />
      </div>
    </div>
  );
}
