import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="border-b border-line">
      <div className="mx-auto flex max-w-5xl items-end justify-between gap-4 px-4 py-4">
        <Link href="/" className="block">
          <div className="text-[11px] uppercase tracking-[0.22em] text-muted">iswhatis.org</div>
          <div className="text-2xl font-semibold tracking-tight">IsWhatIs</div>
        </Link>
        <nav className="flex flex-wrap items-center justify-end gap-4 text-sm">
          <Link href="/andrews-tests" className="underline-offset-4 hover:underline">
            Andrew&apos;s tests
          </Link>
          <Link href="/matchups" className="underline-offset-4 hover:underline">
            Matchups
          </Link>
          <Link href="/submit" className="underline-offset-4 hover:underline">
            Submit
          </Link>
          <Link href="/sponsor" className="underline-offset-4 hover:underline">
            Sponsor
          </Link>
        </nav>
      </div>
    </header>
  );
}
