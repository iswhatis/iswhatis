"use client";

import { FormEvent, useState } from "react";

export function NewsletterSignup() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setStatus("loading");
    try {
      const response = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await response.json()) as { message?: string; error?: string };
      if (!response.ok) {
        setStatus("error");
        setMessage(data.error ?? "Could not sign up.");
        return;
      }
      setStatus("ok");
      setMessage(data.message ?? "You're on the list.");
      setEmail("");
    } catch {
      setStatus("error");
      setMessage("Could not sign up.");
    }
  }

  return (
    <section className="border border-line bg-paper-2 p-4 sm:p-5">
      <h2 className="text-lg font-semibold tracking-tight">
        IsWhatIs Weekly Dispatch — 5 real local LLM picks every Tuesday
      </h2>
      <form onSubmit={onSubmit} className="mt-3 flex flex-col gap-2 sm:flex-row">
        <label className="sr-only" htmlFor="newsletter-email">
          Email
        </label>
        <input
          id="newsletter-email"
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@domain.com"
          className="min-w-0 flex-1 border border-line bg-paper px-3 py-2 text-sm outline-none focus:border-ink"
        />
        <button
          type="submit"
          disabled={status === "loading"}
          className="border border-ink bg-ink px-4 py-2 text-sm font-medium text-paper-2 disabled:opacity-60"
        >
          {status === "loading" ? "Saving…" : "Subscribe"}
        </button>
      </form>
      {message ? (
        <p className={`mt-2 text-sm ${status === "error" ? "text-accent" : "text-muted"}`}>{message}</p>
      ) : null}
    </section>
  );
}
