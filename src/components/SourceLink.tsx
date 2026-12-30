import { ExternalLink } from "lucide-react";
import type { ReactNode } from "react";

export function SourceLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  const label = typeof children === "string" ? children : "";
  const wrapUrl = /^https?:\/\//.test(label);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-11 max-w-full items-start gap-1.5 text-base text-accent underline-offset-4 hover:underline"
    >
      <span className={wrapUrl ? "source-link-url" : "source-link-title"}>{children}</span>
      <ExternalLink className="mt-1 size-4 shrink-0" aria-hidden="true" />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
