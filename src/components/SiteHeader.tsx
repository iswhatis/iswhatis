"use client";

import { FlaskConical, Menu, Scale, Send, Handshake } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const LINKS = [
  { href: "/andrews-tests", label: "My tests", icon: FlaskConical },
  { href: "/matchups", label: "Matchups", icon: Scale },
  { href: "/submit", label: "Share a run", icon: Send },
  { href: "/sponsor", label: "Sponsor", icon: Handshake },
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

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
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                className="nav-link gap-2"
                aria-current={current ? "page" : undefined}
              >
                <Icon className="size-4" aria-hidden="true" />
                {link.label}
              </Link>
            );
          })}
        </nav>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon" className="menu-button border-line bg-bg-elevated text-text">
              <Menu aria-hidden="true" />
              <span className="sr-only">Open menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="border-line bg-bg-card text-text">
            <SheetHeader>
              <SheetTitle>IsWhatIs</SheetTitle>
              <SheetDescription>Notebook pages</SheetDescription>
            </SheetHeader>
            <nav className="grid gap-2 px-4" aria-label="Primary">
              {LINKS.map((link) => {
                const current = pathname === link.href || pathname.startsWith(`${link.href}/`);
                const Icon = link.icon;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="nav-link justify-start gap-3 px-3"
                    aria-current={current ? "page" : undefined}
                    onClick={() => setOpen(false)}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
