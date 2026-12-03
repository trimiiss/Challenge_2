import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-md px-4 py-24 text-center">
      <p className="text-sm font-semibold text-brand">404</p>
      <h1 className="mt-2 text-2xl font-bold">Not found</h1>
      <p className="mt-2 text-sm text-ink-3">This page or passport does not exist.</p>
      <Link href="/" className="btn btn-secondary mt-6">
        Home
      </Link>
    </main>
  );
}
