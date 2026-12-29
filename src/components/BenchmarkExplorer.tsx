"use client";

import { FormEvent, useMemo, useState } from "react";
import { BenchmarkCard } from "@/components/BenchmarkCard";
import { MiniBar } from "@/components/MiniBar";
import { VariantBadge } from "@/components/VariantBadge";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatNum } from "@/lib/format";
import { OWNER_TEST_SOURCE_LABEL } from "@/lib/owner-tests";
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

  const maxSpeed = Math.max(...filtered.map((entry) => entry.tokens_per_sec), 1);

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
    <section id="matcher" className="space-y-4">
      <div>
        <p className="kicker">Device matcher</p>
        <h2 className="mt-2 section-title">Find a run for the machine you own</h2>
        <p className="lede mt-2">
          Filter by device, or by stock, barebones, abliterated, Heretic, and uncensored
          variants. These are sourced measurements, not guesses.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {PILLS.map((pill) => (
          <button
            key={pill}
            type="button"
            className={`chip ${device === pill ? "is-active" : ""}`}
            aria-pressed={device === pill}
            onClick={() => setDevice(pill)}
          >
            {pill}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        {VARIANT_FILTERS.map((pill) => (
          <button
            key={pill}
            type="button"
            className={`chip ${variant === pill ? "is-active" : ""}`}
            aria-pressed={variant === pill}
            onClick={() => setVariant(pill)}
          >
            {pill}
          </button>
        ))}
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
          className="input"
        />
        <Button type="submit">Search</Button>
      </form>

      <div className="grid gap-3 sm:grid-cols-3">
        <label className="label">
          Runtime
          <select value={runtime} onChange={(event) => setRuntime(event.target.value)} className="select">
            {runtimes.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
        <label className="label">
          Use case
          <select value={useCase} onChange={(event) => setUseCase(event.target.value)} className="select">
            {useCases.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
        <label className="label">
          Sort
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value as SortKey)}
            className="select"
          >
            <option value="fastest">Fastest</option>
            <option value="smallest">Smallest</option>
            <option value="lowest_ram">Lowest RAM</option>
          </select>
        </label>
      </div>

      <p className="font-mono text-sm tabular text-muted">
        {filtered.length} result{filtered.length === 1 ? "" : "s"}
      </p>

      {filtered.length === 0 ? (
        <div className="empty-state">
          {variant === "All"
            ? "No matching runs. Try another device, runtime, variant, or search."
            : `No ${variantLabel(variantFilterToType(variant) ?? "stock")} runs match these filters. Try All or another device.`}
        </div>
      ) : (
        <>
          <div className="table-wrap hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>#</TableHead>
                  <TableHead>Model</TableHead>
                  <TableHead>Device</TableHead>
                  <TableHead>tok/s</TableHead>
                  <TableHead>Speed</TableHead>
                  <TableHead>RAM</TableHead>
                  <TableHead>Runtime</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((entry, index) => (
                  <TableRow key={entry.id} className={index === 0 ? "is-winner" : undefined}>
                    <TableCell className="num">{index + 1}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold">{entry.model_name}</span>
                        <VariantBadge variant={entry.variant_type} />
                        {entry.source_label === OWNER_TEST_SOURCE_LABEL ? (
                          <Badge className="border-accent bg-accent text-accent-ink">{OWNER_TEST_SOURCE_LABEL}</Badge>
                        ) : null}
                      </div>
                      <div className="mt-1 font-mono text-xs text-muted">
                        {formatNum(entry.params_b)}B · {entry.quantization}
                      </div>
                    </TableCell>
                    <TableCell className="text-base text-text-secondary">{entry.device_name}</TableCell>
                    <TableCell className="num text-accent">{formatNum(entry.tokens_per_sec)}</TableCell>
                    <TableCell className="min-w-32">
                      <MiniBar
                        value={entry.tokens_per_sec}
                        max={maxSpeed}
                        tone={index === 0 ? "win" : "runner"}
                      />
                    </TableCell>
                    <TableCell className="num">{formatNum(entry.ram_gb, 0)} GB</TableCell>
                    <TableCell className="text-base text-text-secondary">{entry.runtime}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <div className="grid gap-3 md:hidden">
            {filtered.map((entry, index) => (
              <BenchmarkCard key={entry.id} entry={entry} maxSpeed={maxSpeed} rank={index + 1} />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
