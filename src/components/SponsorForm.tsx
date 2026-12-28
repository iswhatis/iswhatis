"use client";

import { FormEvent, useState } from "react";

const initial = {
  name: "",
  company: "",
  email: "",
  website_url: "",
  preferred_week: "",
  message: "",
};

export function SponsorForm() {
  const [form, setForm] = useState(initial);
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "error">("idle");
  const [message, setMessage] = useState("");

  function set<K extends keyof typeof initial>(key: K, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setStatus("loading");
    try {
      const response = await fetch("/api/sponsor-inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await response.json()) as { message?: string; error?: string };
      if (!response.ok) {
        setStatus("error");
        setMessage(data.error ?? "Could not send inquiry.");
        return;
      }
      setStatus("ok");
      setMessage(data.message ?? "Inquiry sent.");
      setForm(initial);
    } catch {
      setStatus("error");
      setMessage("Could not send inquiry.");
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Name" value={form.name} onChange={(v) => set("name", v)} required />
        <Field label="Company" value={form.company} onChange={(v) => set("company", v)} required />
      </div>
      <Field label="Email" value={form.email} onChange={(v) => set("email", v)} type="email" required />
      <Field label="Website URL" value={form.website_url} onChange={(v) => set("website_url", v)} type="url" />
      <Field
        label="Preferred week"
        value={form.preferred_week}
        onChange={(v) => set("preferred_week", v)}
        type="date"
      />
      <label className="text-sm">
        Message
        <textarea
          required
          value={form.message}
          onChange={(event) => set("message", event.target.value)}
          rows={5}
          className="mt-1 w-full border border-line bg-paper-2 px-3 py-2 outline-none focus:border-ink"
        />
      </label>
      <button
        type="submit"
        disabled={status === "loading"}
        className="border border-ink bg-ink px-4 py-2 text-sm font-medium text-paper-2 disabled:opacity-60"
      >
        {status === "loading" ? "Sending…" : "Get in touch"}
      </button>
      {message ? (
        <p className={`text-sm ${status === "error" ? "text-accent" : "text-muted"}`}>{message}</p>
      ) : null}
    </form>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  required,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  required?: boolean;
}) {
  return (
    <label className="text-sm">
      {label}
      <input
        type={type}
        value={value}
        required={required}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1 w-full border border-line bg-paper-2 px-3 py-2 outline-none focus:border-ink"
      />
    </label>
  );
}
