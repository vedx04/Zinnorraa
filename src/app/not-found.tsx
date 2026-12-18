import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto flex max-w-2xl flex-col items-center justify-center px-6 py-24 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.26em] text-accent">
        404
      </p>
      <h1 className="mt-3 font-serif text-4xl font-medium tracking-tight text-foreground sm:text-5xl">
        Page not found
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
        The page or jewellery piece you are looking for is no longer available
        or may have moved.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/shop"
          className="rounded-full bg-foreground px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-background transition hover:bg-accent"
        >
          Browse Collection
        </Link>
        <Link
          href="/"
          className="rounded-full border border-border px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-foreground transition hover:border-foreground"
        >
          Return Home
        </Link>
      </div>
    </section>
  );
}
