"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/andrews-tests", label: "My tests" },
  { href: "/matchups", label: "Matchups" },
  { href: "/submit", label: "Share a run" },
  { href: "/sponsor", label: "Sponsor" },
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  return (
    <header className="site-header">
      <div className="wrap header-bar">
        <Link href="/" className="brand">
          <span className="brand-mark">IW</span>
          <span>
            <span className="brand-name">IsWhatIs</span>
            <span className="brand-domain">iswhatis.org</span>
          </span>
        </Link>
        <nav className="site-nav" aria-label="Primary">
          {LINKS.map((link) => {
            const current = pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                className="nav-link"
                aria-current={current ? "page" : undefined}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
