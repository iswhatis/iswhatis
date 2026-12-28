"use client";

import { FormEvent, useState } from "react";
import { DEVICE_CATEGORIES, VARIANT_TYPES } from "@/lib/types";
import { variantLabel } from "@/lib/variants";

const initial = {
  model_name: "",
  params_b: "",
  quantization: "",
  device_category: "iPhone",
  device_name: "",
  ram_gb: "",
  runtime: "",
  tokens_per_sec: "",
  peak_ram_gb: "",
  heat_notes: "",
  use_case: "",
  setup_command: "",
  source_url: "",
  submitter_email: "",
  variant_type: "stock",
};

export function SubmitForm() {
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
      const response = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          params_b: Number(form.params_b),
          ram_gb: Number(form.ram_gb),
          tokens_per_sec: Number(form.tokens_per_sec),
          peak_ram_gb: form.peak_ram_gb === "" ? null : Number(form.peak_ram_gb),
        }),
      });
      const data = (await response.json()) as { message?: string; error?: string };
      if (!response.ok) {
        setStatus("error");
        setMessage(data.error ?? "Could not submit.");
        return;
      }
      setStatus("ok");
      setMessage(data.message ?? "Submitted.");
      setForm(initial);
    } catch {
      setStatus("error");
      setMessage("Could not submit.");
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-3">
      <Field label="Model name" value={form.model_name} onChange={(v) => set("model_name", v)} required />
      <label className="text-sm">
        Variant type
        <select
          value={form.variant_type}
          onChange={(event) => set("variant_type", event.target.value)}
          className="mt-1 w-full border border-line bg-paper-2 px-3 py-2"
        >
          {VARIANT_TYPES.map((variant) => (
            <option key={variant} value={variant}>
              {variantLabel(variant)}
            </option>
          ))}
        </select>
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field
          label="Parameters (billions, under 10)"
          value={form.params_b}
          onChange={(v) => set("params_b", v)}
          type="number"
          step="0.1"
          required
        />
        <Field
          label="Quantization"
          value={form.quantization}
          onChange={(v) => set("quantization", v)}
          required
        />
      </div>
      <label className="text-sm">
        Device category
        <select
          value={form.device_category}
          onChange={(event) => set("device_category", event.target.value)}
          className="mt-1 w-full border border-line bg-paper-2 px-3 py-2"
        >
          {DEVICE_CATEGORIES.map((category) => (
            <option key={category}>{category}</option>
          ))}
        </select>
      </label>
      <Field label="Exact device" value={form.device_name} onChange={(v) => set("device_name", v)} required />
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Device RAM (GB)" value={form.ram_gb} onChange={(v) => set("ram_gb", v)} type="number" step="0.1" required />
        <Field label="Runtime" value={form.runtime} onChange={(v) => set("runtime", v)} required />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field
          label="Tokens per second"
          value={form.tokens_per_sec}
          onChange={(v) => set("tokens_per_sec", v)}
          type="number"
          step="0.01"
          required
        />
        <Field
          label="Peak RAM GB (optional)"
          value={form.peak_ram_gb}
          onChange={(v) => set("peak_ram_gb", v)}
          type="number"
          step="0.01"
        />
      </div>
      <Field label="Heat notes (optional)" value={form.heat_notes} onChange={(v) => set("heat_notes", v)} />
      <Field label="Use case" value={form.use_case} onChange={(v) => set("use_case", v)} required />
      <Field
        label="Setup command"
        value={form.setup_command}
        onChange={(v) => set("setup_command", v)}
        required
      />
      <Field
        label="Source URL"
        value={form.source_url}
        onChange={(v) => set("source_url", v)}
        type="url"
        required
      />
      <Field
        label="Your email (optional)"
        value={form.submitter_email}
        onChange={(v) => set("submitter_email", v)}
        type="email"
      />
      <button
        type="submit"
        disabled={status === "loading"}
        className="border border-ink bg-ink px-4 py-2 text-sm font-medium text-paper-2 disabled:opacity-60"
      >
        {status === "loading" ? "Sending…" : "Submit benchmark"}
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
  step,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  required?: boolean;
  step?: string;
}) {
  return (
    <label className="text-sm">
      {label}
      <input
        type={type}
        value={value}
        required={required}
        step={step}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1 w-full border border-line bg-paper-2 px-3 py-2 outline-none focus:border-ink"
      />
    </label>
  );
}
