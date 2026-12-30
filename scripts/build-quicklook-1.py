#!/usr/bin/env python3
"""Build calculator-test page data from the M.I.N.D. raw run.

Scoring: last 'ANSWER:' occurrence, rest of that line. Normalize commas, $, %,
surrounding whitespace, and trailing zeros. Exact match. Prefix required.
"""

from __future__ import annotations

import csv
import json
import re
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RAW_CANDIDATES = [
    Path("/cursor/stores/bot/iswhatis/quicklook1/2026-12-30-raw.jsonl"),
    ROOT / "data-src" / "2026-12-30-raw.jsonl",
]
PROBLEMS_CANDIDATES = [
    Path("/cursor/stores/bot/iswhatis/quicklook1/2026-12-30-problems.json"),
    ROOT / "data-src" / "2026-12-30-problems.json",
]
OUT_JSON = ROOT / "src" / "data" / "quicklook-1.json"
OUT_CSV = ROOT / "public" / "data" / "smart-enough-calculator.csv"

FAMILIES = [
    ("Qwen", ["qwen2.5:1.5b", "qwen3:1.7b", "qwen3:4b", "qwen3.5:4b", "qwen2.5:7b"]),
    ("Llama", ["llama3.2:3b"]),
    ("Gemma", ["gemma3:1b", "gemma3:4b"]),
    ("Phi", ["phi4-mini"]),
]
NO_TOOL_SUPPORT = {"gemma3:1b", "gemma3:4b"}
SIZES = {
    "qwen2.5:1.5b": "1.5B",
    "qwen3:1.7b": "1.7B",
    "qwen3:4b": "4B",
    "qwen3.5:4b": "4B",
    "qwen2.5:7b": "7B",
    "llama3.2:3b": "3B",
    "gemma3:1b": "1B",
    "gemma3:4b": "4B",
    "phi4-mini": "3.8B",
}


def first_existing(paths: list[Path]) -> Path:
    for path in paths:
        if path.exists():
            return path
    raise FileNotFoundError(paths)


def last_answer_line(text: str) -> str | None:
    last = None
    for line in (text or "").splitlines():
        if "ANSWER:" in line:
            last = line[line.rfind("ANSWER:") + len("ANSWER:") :]
    return last


def normalize(value: str | None) -> str | None:
    if value is None:
        return None
    text = value.strip().replace(",", "").replace("$", "").replace("%", "").strip()
    if re.fullmatch(r"-?\d+\.\d+", text):
        text = text.rstrip("0").rstrip(".")
    return text


def score_row(row: dict) -> dict:
    content = row.get("final_content") or ""
    raw_parsed = last_answer_line(content)
    parsed = normalize(raw_parsed) if raw_parsed is not None else None
    expected = normalize(row["expected"])
    correct = parsed is not None and parsed == expected
    truncations = sum(1 for resp in row.get("responses") or [] if resp.get("done_reason") == "length")
    tool_calls = row.get("tool_calls") or []
    return {
        "model": row["model"],
        "arm": row["arm"],
        "problem_id": row["problem_id"],
        "question_id": row["question_id"],
        "wording": row["wording"],
        "prompt": f"Q{row['question_id']}{row['wording']}",
        "category": row["category"],
        "expected": row["expected"],
        "parsed": parsed,
        "correct": correct,
        "tool_calls": len(tool_calls),
        "called_tool": len(tool_calls) > 0,
        "tool_limit_reached": bool(row.get("tool_limit_reached")),
        "truncations": truncations,
        "seconds": row.get("seconds"),
        "final_content": content,
    }


def arm_scores(items: list[dict]) -> dict:
    calc = [x for x in items if x["category"] == "calculator"]
    theory = [x for x in items if x["category"] == "theory"]
    return {
        "calculator": sum(1 for x in calc if x["correct"]),
        "calculator_n": len(calc),
        "theory": sum(1 for x in theory if x["correct"]),
        "theory_n": len(theory),
        "total": sum(1 for x in items if x["correct"]),
        "n": len(items),
        "truncations": sum(x["truncations"] for x in items),
        "tool_calls": sum(x["tool_calls"] for x in items),
        "theory_prompts_with_tool": sum(1 for x in theory if x["called_tool"]),
        "avg_seconds": round(sum(x["seconds"] or 0 for x in items) / max(len(items), 1), 1),
    }


def main() -> None:
    raw_path = first_existing(RAW_CANDIDATES)
    problems_path = first_existing(PROBLEMS_CANDIDATES)
    rows = [json.loads(line) for line in raw_path.read_text().splitlines() if line.strip()]
    problems = json.loads(problems_path.read_text())
    scored = [score_row(row) for row in rows]

    by_model: dict[str, dict[str, list[dict]]] = defaultdict(lambda: defaultdict(list))
    for item in scored:
        by_model[item["model"]][item["arm"]].append(item)

    models = []
    for family, names in FAMILIES:
        for name in names:
            no_tool = arm_scores(by_model[name]["no_tool"])
            with_tool_rows = by_model[name].get("with_tool")
            with_tool = arm_scores(with_tool_rows) if with_tool_rows else None
            models.append(
                {
                    "id": name,
                    "family": family,
                    "size": SIZES[name],
                    "tool_support": name not in NO_TOOL_SUPPORT,
                    "no_tool": no_tool,
                    "with_tool": with_tool,
                }
            )

    truncations = sum(x["truncations"] for x in scored)
    limit_hits = [
        {"model": x["model"], "arm": x["arm"], "prompt": x["prompt"]}
        for x in scored
        if x["tool_limit_reached"]
    ]

    payload = {
        "slug": "smart-enough-calculator",
        "title": "Smart enough to use a calculator?",
        "subtitle": "10 prompts, not a full benchmark",
        "tested_on": "2026-12-30",
        "started": "2026-12-30T02:13:35-08:00",
        "finished": "2026-12-30T05:32:08-08:00",
        "started_label": "2:13 AM PT",
        "finished_label": "5:32 AM PT",
        "runtime_label": "3 hours 18 minutes",
        "hardware": "2018 Mac mini, Intel Core i7-8700B, 64 GB RAM, CPU only",
        "settings": {
            "temperature": 0,
            "seed": 42,
            "num_ctx": 4096,
            "num_predict": 2048,
            "num_thread": 4,
            "thinking": "off",
            "tool_description": "A calculator is available if you want it.",
            "system_prompt": "Answer with the final number only on the last line as: ANSWER: <number>",
            "tool_round_limit": 3,
        },
        "scoring": "Exact match after the last ANSWER: prefix. Commas, $, %, surrounding whitespace, and trailing zeros are ignored. No numeric tolerance.",
        "problems": problems,
        "families": [{"name": name, "models": ids} for name, ids in FAMILIES],
        "models": models,
        "observations": {
            "runs": len(scored),
            "truncations": truncations,
            "tool_round_limit_hits": limit_hits,
            "prefix_misses_claimed_examples": [
                {"model": "qwen3:1.7b", "arm": "with_tool", "prompt": "Q4B"},
                {"model": "gemma3:4b", "arm": "no_tool", "prompt": "Q1A"},
                {"model": "qwen2.5:1.5b", "arm": "with_tool", "prompt": "Q1A"},
                {"model": "qwen2.5:1.5b", "arm": "with_tool", "prompt": "Q4B"},
            ],
            "phi_tool_calls": sum(
                x["tool_calls"] for x in scored if x["model"] == "phi4-mini" and x["arm"] == "with_tool"
            ),
            "cpu_monitor": {
                "samples": 193,
                "min": 76,
                "max": 100,
                "avg": 88.2,
                "below_100": 182,
            },
        },
        "examples": {
            "good": {
                "model": "llama3.2:3b",
                "arm": "with_tool",
                "prompt": "Q1A",
                "tool": "(68473*3927)-(4518*2764)",
                "tool_result": "256405719",
                "quote": "ANSWER: 256405719",
            },
            "failure": {
                "model": "qwen2.5:7b",
                "arm": "with_tool",
                "prompt": "Q1A",
                "first_tool": "68473 * 3927 - 4518 * 2764",
                "first_result": "256405719",
                "later_result": "256110891",
                "quote": "ANSWER: 256110891",
            },
        },
        "csv_path": "/data/smart-enough-calculator.csv",
    }

    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    OUT_JSON.write_text(json.dumps(payload, indent=2) + "\n")

    OUT_CSV.parent.mkdir(parents=True, exist_ok=True)
    fieldnames = [
        "model",
        "arm",
        "problem_id",
        "question_id",
        "wording",
        "prompt",
        "category",
        "expected",
        "parsed",
        "correct",
        "tool_calls",
        "called_tool",
        "tool_limit_reached",
        "truncations",
        "seconds",
    ]
    with OUT_CSV.open("w", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=fieldnames)
        writer.writeheader()
        for item in scored:
            writer.writerow({key: item[key] if item[key] is not None else "" for key in fieldnames})

    print(f"wrote {OUT_JSON}")
    print(f"wrote {OUT_CSV}")
    print(f"truncations {truncations} limit_hits {len(limit_hits)}")


if __name__ == "__main__":
    main()
