"use client";

import { X } from "lucide-react";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import type { ActiveSponsor } from "@/lib/types";

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function isClosed() {
  return sessionStorage.getItem("iswhatis-sponsor-closed") === "1";
}

function closeBar() {
  sessionStorage.setItem("iswhatis-sponsor-closed", "1");
  listeners.forEach((listener) => listener());
}

export function SponsorBar({ sponsor }: { sponsor: ActiveSponsor | null }) {
  const hidden = useSyncExternalStore(subscribe, isClosed, () => false);

  if (hidden) return null;

  const href = sponsor ? `/go/${sponsor.slug}` : "/sponsor";
  const label = sponsor
    ? `${sponsor.sponsor_name}${sponsor.tagline ? ` — ${sponsor.tagline}` : ""}`
    : "One quiet sponsor slot is open if you want to support the notebook.";

  return (
    <div className="border-b border-line bg-accent-dim text-text">
      <div className="wrap flex items-center gap-3 py-1 text-sm">
        {sponsor ? (
          <a href={href} className="min-h-11 min-w-0 flex-1 content-center leading-snug text-accent hover:underline">
            Sponsored by {label}
          </a>
        ) : (
          <Link href={href} className="min-h-11 min-w-0 flex-1 content-center leading-snug text-accent hover:underline">
            {label}
          </Link>
        )}
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Close sponsor bar"
          className="shrink-0 text-text-secondary hover:bg-bg-hover hover:text-text"
          onClick={closeBar}
        >
          <X aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
