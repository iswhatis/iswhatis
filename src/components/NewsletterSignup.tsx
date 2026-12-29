"use client";

import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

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
    <Card className="gap-3 py-5">
      <div className="px-5">
      <p className="kicker">If you want a note on Tuesdays</p>
      <h2 className="mt-2 text-xl font-semibold tracking-tight">
        IsWhatIs Weekly Dispatch — 5 real local LLM picks every Tuesday
      </h2>
      <p className="mt-2 text-base leading-7 text-text-secondary">
        Optional. No popups. Just a short list of runs worth a look.
      </p>
      <form onSubmit={onSubmit} className="mt-4 flex flex-col gap-2 sm:flex-row">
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
          className="input min-w-0 flex-1"
        />
        <Button type="submit" disabled={status === "loading"}>
          {status === "loading" ? "Saving…" : "Subscribe"}
        </Button>
      </form>
      {message ? (
        <p className={`mt-2 text-base ${status === "error" ? "text-lose" : "text-text-secondary"}`}>{message}</p>
      ) : null}
      </div>
    </Card>
  );
}
