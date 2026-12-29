"use client";

import { FormEvent, useMemo, useState } from "react";
import { BenchmarkCard } from "@/components/BenchmarkCard";
import { VARIANT_FILTERS, type Entry, type SortKey, type VariantFilter } from "@/lib/types";
import { variantFilterToType, variantLabel } from "@/lib/variants";

const PILLS = [
  "All",
  "iPhone",
  "Android",
  "MacBook Air",
  "8GB/16GB Laptop",
  "Mini PC",
  "Raspberry Pi",
] as const;

export function BenchmarkExplorer({ entries }: { entries: Entry[] }) {
  const [device, setDevice] = useState<(typeof PILLS)[number]>("All");
  const [variant, setVariant] = useState<VariantFilter>("All");
  const [query, setQuery] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [runtime, setRuntime] = useState("All");
  const [useCase, setUseCase] = useState("All");
  const [sort, setSort] = useState<SortKey>("fastest");

  const runtimes = useMemo(
    () => ["All", ...Array.from(new Set(entries.map((entry) => entry.runtime))).sort()],
    [entries],
  );
  const useCases = useMemo(
    () => ["All", ...Array.from(new Set(entries.map((entry) => entry.use_case))).sort()],
    [entries],
  );

  const filtered = useMemo(() => {
    const needle = (submittedQuery || query).trim().toLowerCase();
    const next = entries.filter((entry) => {
      if (device !== "All" && entry.device_category !== device) return false;
      const variantType = variantFilterToType(variant);
      if (variantType && entry.variant_type !== variantType) return false;
      if (runtime !== "All" && entry.runtime !== runtime) return false;
      if (useCase !== "All" && entry.use_case !== useCase) return false;
      if (!needle) return true;
      const haystack = [
        entry.model_name,
        entry.device_name,
        entry.device_category,
        entry.runtime,
        entry.use_case,
        entry.notes ?? "",
        entry.quantization,
        entry.variant_type,
        entry.source_label,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(needle);
    });
    next.sort((a, b) => {
      if (sort === "smallest") return a.params_b - b.params_b;
      if (sort === "lowest_ram") return a.ram_gb - b.ram_gb || (a.peak_ram_gb ?? 99) - (b.peak_ram_gb ?? 99);
      return b.tokens_per_sec - a.tokens_per_sec;
    });
    return next;
  }, [entries, device, variant, runtime, useCase, query, submittedQuery, sort]);

  async function onSearch(event: FormEvent) {
    event.preventDefault();
    const nextQuery = query.trim();
    setSubmittedQuery(nextQuery);
    const needle = nextQuery.toLowerCase();
    const matches = entries.filter((entry) => {
      if (device !== "All" && entry.device_category !== device) return false;
      const variantType = variantFilterToType(variant);
      if (variantType && entry.variant_type !== variantType) return false;
      if (runtime !== "All" && entry.runtime !== runtime) return false;
      if (useCase !== "All" && entry.use_case !== useCase) return false;
      if (!needle) return true;
      const haystack = [
        entry.model_name,
        entry.device_name,
        entry.device_category,
        entry.runtime,
        entry.use_case,
        entry.notes ?? "",
        entry.quantization,
        entry.variant_type,
        entry.source_label,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(needle);
    });
    if (nextQuery && matches.length === 0) {
      void fetch("/api/search-miss", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: nextQuery,
          device_category: device === "All" ? null : device,
          runtime: runtime === "All" ? null : runtime,
          use_case: useCase === "All" ? null : useCase,
          sort,
        }),
      });
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
          {PILLS.map((pill) => {
            const active = device === pill;
            return (
              <button
                key={pill}
                type="button"
                onClick={() => setDevice(pill)}
                className={`border px-3 py-1.5 text-sm ${
                  active ? "border-ink bg-ink text-paper-2" : "border-line bg-paper-2 text-ink"
                }`}
              >
                {pill}
              </button>
            );
          })}
      </div>

      <div className="flex flex-wrap gap-2">
          {VARIANT_FILTERS.map((pill) => {
            const active = variant === pill;
            return (
              <button
                key={pill}
                type="button"
                onClick={() => setVariant(pill)}
                className={`border px-3 py-1.5 text-sm ${
                  active ? "border-ink bg-ink text-paper-2" : "border-line bg-paper-2 text-ink"
                }`}
              >
                {pill}
              </button>
            );
          })}
      </div>

      <form onSubmit={onSearch} className="grid gap-2 sm:grid-cols-[1fr_auto]">
        <label className="sr-only" htmlFor="benchmark-search">
          Search benchmarks
        </label>
        <input
          id="benchmark-search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setSubmittedQuery("");
          }}
          placeholder="Search model, device, runtime, use case, notes"
          className="border border-line bg-paper-2 px-3 py-2 text-sm outline-none focus:border-ink"
        />
        <button type="submit" className="border border-ink bg-ink px-4 py-2 text-sm text-paper-2">
          Search
        </button>
      </form>

      <div className="grid gap-2 sm:grid-cols-3">
        <label className="text-xs uppercase tracking-wider text-muted">
          Runtime
          <select
            value={runtime}
            onChange={(event) => setRuntime(event.target.value)}
            className="mt-1 w-full border border-line bg-paper-2 px-3 py-2 text-sm text-ink"
          >
            {runtimes.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
        <label className="text-xs uppercase tracking-wider text-muted">
          Use case
          <select
            value={useCase}
            onChange={(event) => setUseCase(event.target.value)}
            className="mt-1 w-full border border-line bg-paper-2 px-3 py-2 text-sm text-ink"
          >
            {useCases.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
        <label className="text-xs uppercase tracking-wider text-muted">
          Sort
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value as SortKey)}
            className="mt-1 w-full border border-line bg-paper-2 px-3 py-2 text-sm text-ink"
          >
            <option value="fastest">Fastest</option>
            <option value="smallest">Smallest</option>
            <option value="lowest_ram">Lowest RAM</option>
          </select>
        </label>
      </div>

      <p className="font-mono text-xs tabular text-muted">
        {filtered.length} result{filtered.length === 1 ? "" : "s"}
      </p>

      {filtered.length === 0 ? (
        <div className="border border-line bg-paper-2 p-4 text-sm text-muted">
          {variant === "All"
            ? "No matching runs. Try another device, runtime, variant, or search."
            : `No ${variantLabel(variantFilterToType(variant) ?? "stock")} runs match these filters. Try All or another device.`}
        </div>
      ) : (
        <div className="grid gap-3">
          {filtered.map((entry) => (
            <BenchmarkCard key={entry.id} entry={entry} />
          ))}
        </div>
      )}
    </div>
  );
}
