import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="wrap flex flex-1 flex-col justify-center py-16">
      <p className="kicker">404</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight">This page is not on the board.</h1>
      <p className="lede mt-3">The URL does not match a published IsWhatIs page.</p>
      <p className="mt-6">
        <Link href="/" className="btn btn-primary">
          Back to the matcher
        </Link>
      </p>
    </main>
  );
}
