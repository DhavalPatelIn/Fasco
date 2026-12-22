"use client";

import Link from "next/link";

export default function ErrorPage({ retry }: { error: Error; retry: () => void }) {
  return (
    <div className="wrap section text-center">
      <h1 className="h2">This page did not load</h1>
      <p className="section-intro mt-5">The store did not answer in time. Your cart is safe.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button type="button" className="btn" onClick={() => retry()}>
          Try again
        </button>
        <Link href="/" className="btn btn--outline">
          Go to the home page
        </Link>
      </div>
    </div>
  );
}
