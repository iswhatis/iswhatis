"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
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
    : "Sponsor IsWhatIs — reach local LLM builders ($150/wk) →";

  return (
    <div className="border-b border-line bg-ink text-paper-2">
      <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-2 text-sm">
        {sponsor ? (
          <a href={href} className="min-w-0 flex-1 leading-snug underline-offset-2 hover:underline">
            Sponsored by {label}
          </a>
        ) : (
          <Link href={href} className="min-w-0 flex-1 leading-snug underline-offset-2 hover:underline">
            {label}
          </Link>
        )}
        <button
          type="button"
          aria-label="Close sponsor bar"
          className="shrink-0 px-1 text-paper-2/80 hover:text-paper-2"
          onClick={closeBar}
        >
          ×
        </button>
      </div>
    </div>
  );
}
