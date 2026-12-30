import Link from "next/link";
import { seedFallbackEntries } from "@/lib/data";

export function SiteFooter() {
  const count = seedFallbackEntries().length;
  return (
    <footer className="mt-auto border-t border-line bg-bg-elevated">
      <div className="wrap flex flex-col gap-5 py-8 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-lg font-semibold tracking-tight">IsWhatIs</p>
          <p className="mt-2 max-w-md text-sm leading-6 text-text-secondary">
            Real local LLM speeds on real hardware. No hype—just what actually runs.
          </p>
        </div>
        <nav className="flex flex-wrap gap-1" aria-label="Footer">
          <Link href="/matchups" className="nav-link">
            Matchups
          </Link>
          <Link href="/andrews-tests" className="nav-link">
            My tests
          </Link>
          <Link href="/submit" className="nav-link">
            Share a run
          </Link>
          <Link href="/sponsor" className="nav-link">
            Sponsor
          </Link>
          <Link href="/credits" className="nav-link">
            Photo credits
          </Link>
        </nav>
        <p className="font-mono text-xs tabular text-muted">{count} verified runs · under 10B</p>
      </div>
    </footer>
  );
}
