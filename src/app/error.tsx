"use client";

import { useEffect } from "react";

export default function ErrorPage({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="container-page max-w-2xl py-24 text-center">
      <h1 className="page-title">Something went wrong</h1>
      <p className="mt-4 text-sm text-muted">
        We couldn&apos;t load this page. Please try again.
      </p>
      <button type="button" onClick={retry} className="btn btn-primary mt-8">
        Try Again
      </button>
    </section>
  );
}
