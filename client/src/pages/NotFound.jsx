import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-5xl px-5 py-28 sm:px-8">
      <p className="text-sm text-stone-500">Error 404</p>
      <h1 className="mt-4 font-display text-6xl tracking-tight text-stone-900">This page doesn't exist.</h1>
      <p className="mt-5 max-w-md text-stone-600">The link may be old, or the address has a typo.</p>
      <Link
        to="/"
        className="mt-10 inline-flex h-10 items-center rounded-md bg-stone-900 px-4 text-sm font-medium text-stone-50 transition hover:bg-stone-700"
      >
        Back to home
      </Link>
    </div>
  );
}
