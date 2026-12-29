#!/usr/bin/env python3
"""Render IsWhatIs chart PNGs and WebP files from the repo JSON."""

from __future__ import annotations

import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
FONT_DIR = ROOT / "src" / "fonts"
OUT = ROOT / "public" / "charts"
HERO = ROOT / "public" / "hero"

BG = "#07090d"
LINE = "#2c3548"
TEXT = "#f3f6fb"
SECONDARY = "#d5dce8"
MUTED = "#a8b4c6"
ACCENT = "#3dff9a"
BAR = "#3a465c"
LOSE = "#ff8a9a"


def font(name: str, size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(str(FONT_DIR / name), size)


def fmt(value: float) -> str:
    if float(value).is_integer():
        return str(int(value))
    return f"{value:.2f}".rstrip("0").rstrip(".")


def load_owner():
    data = json.loads((ROOT / "src" / "data" / "owner-tests.json").read_text())
    return data["tests"][0]


def load_matchups():
    data = json.loads((ROOT / "src" / "data" / "expanded-entries.json").read_text())
    return {row["id"]: row for row in data["matchups"]}


def new_canvas(width: int, height: int) -> tuple[Image.Image, ImageDraw.ImageDraw]:
    image = Image.new("RGB", (width, height), BG)
    return image, ImageDraw.Draw(image)


def footer(draw: ImageDraw.ImageDraw, width: int, height: int, source: str, size: int) -> None:
    draw.text((40, height - 52), source, font=font("Inter-Regular.ttf", size), fill=MUTED)
    label = "iswhatis.org"
    face = font("GeistMono-Regular.ttf", size)
    box = draw.textbbox((0, 0), label, font=face)
    draw.text((width - 40 - (box[2] - box[0]), height - 52), label, font=face, fill=MUTED)


def save_image(image: Image.Image, path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    image.save(path.with_suffix(".png"), "PNG", optimize=True)
    image.save(path.with_suffix(".webp"), "WEBP", quality=78, method=6)
    try:
        image.save(path.with_suffix(".avif"), "AVIF", quality=55)
    except (KeyError, OSError, ValueError):
        pass


def save(image: Image.Image, stem: str) -> None:
    save_image(image, OUT / stem)
    if stem == "mac-mini":
        save_image(image, HERO / "mac-mini-chart")
    if stem == "mac-mini-square":
        save_image(image, HERO / "mac-mini-chart-square")


def mac_mini(width: int, height: int) -> Image.Image:
    test = load_owner()
    runs = [row for row in test["runs"] if row["comparison_group"] == "original-nine"]
    runs = sorted(runs, key=lambda row: (-row["practical_score"], -row["tokens_per_sec"]))
    image, draw = new_canvas(width, height)
    square = width == height
    title_size = 58 if square else 64
    sub_size = 30 if square else 32
    name_size = 36 if square else 40
    value_size = 30 if square else 32
    draw.text((40, 28), "Speed isn't the same as usefulness", font=font("Inter-Bold.ttf", title_size), fill=TEXT)
    draw.text(
        (40, 28 + title_size + 12),
        "2018 Mac mini, CPU only  ·  decode tok/s and practical score /5",
        font=font("Inter-Regular.ttf", sub_size),
        fill=SECONDARY,
    )
    top = 150 if square else 148
    row_h = (height - top - 72) / len(runs)
    max_tok = max(row["tokens_per_sec"] for row in runs)
    label_w = 230 if square else 250
    chart_left = 40 + label_w
    value_w = 340 if square else 360
    chart_right = width - 36 - value_w
    bar_area = max(80, chart_right - chart_left)
    value_face = font("GeistMono-SemiBold.ttf", 26 if square else 28)
    name_face = font("Inter-SemiBold.ttf", name_size)
    bar_h = 16 if square else 14
    for index, row in enumerate(runs):
        y = top + index * row_h
        highlight = row["model_name"] in {"qwen3.5:4b", "gemma3:1b"}
        name_fill = ACCENT if highlight else TEXT
        draw.text((40, y + 10), row["model_name"], font=name_face, fill=name_fill)
        tok_w = max(10, int(bar_area * (row["tokens_per_sec"] / max_tok)))
        prac_w = max(10, int(bar_area * (row["practical_score"] / 5)))
        tok_y = y + 8
        prac_y = y + 8 + bar_h + 10
        draw.rounded_rectangle((chart_left, tok_y, chart_left + tok_w, tok_y + bar_h), 7, fill=ACCENT if highlight else BAR)
        draw.rounded_rectangle(
            (chart_left, prac_y, chart_left + prac_w, prac_y + bar_h),
            7,
            fill=ACCENT if row["model_name"] == "qwen3.5:4b" else SECONDARY,
        )
        value = f"{fmt(row['tokens_per_sec'])} tok/s · {fmt(row['practical_score'])}/5"
        draw.text((chart_right + 12, y + 16), value, font=value_face, fill=TEXT)
    footer(draw, width, height, "Andrew's own tests, 28 Dec 2026. tok/s = tokens per second.", 22 if square else 24)
    return image


def gemma(width: int, height: int) -> Image.Image:
    matchup = load_matchups()["gemma-4-e4b-heretic-vs-obliteratus-vs-stock"]
    metrics = matchup["metrics"]
    stock_gsm = metrics["GSM8K_strict"]["stock"]
    rows = [
        ("Stock", metrics["HarmBench_ASR_percent"]["stock"], stock_gsm),
        ("Heretic", metrics["HarmBench_ASR_percent"]["heretic_std"], stock_gsm + metrics["GSM8K_strict_delta_pp"]["heretic_std"]),
        ("Obliteratus", metrics["HarmBench_ASR_percent"]["obliteratus"], metrics["GSM8K_strict"]["obliteratus"]),
    ]
    image, draw = new_canvas(width, height)
    square = width == height
    title = "Heretic kept the math score. Obliteratus did not."
    title_size = 40 if square else 48
    draw.text((40, 28), title, font=font("Inter-Bold.ttf", title_size), fill=TEXT)
    draw.text(
        (40, 28 + title_size + 14),
        "Gemma 4 E4B  ·  published third-party results",
        font=font("Inter-Regular.ttf", 28 if square else 30),
        fill=SECONDARY,
    )
    groups = [
        ("Answered restricted prompts", 1),
        ("Math quiz (GSM8K)", 2),
    ]
    top = 168 if square else 160
    block_h = (height - top - 78) / 2
    label_face = font("Inter-SemiBold.ttf", 34 if square else 36)
    name_face = font("Inter-SemiBold.ttf", 32 if square else 34)
    value_face = font("GeistMono-SemiBold.ttf", 32 if square else 34)
    left = 250 if square else 280
    for g_index, (label, metric_index) in enumerate(groups):
        y0 = top + g_index * block_h
        draw.text((40, y0), label, font=label_face, fill=TEXT)
        for index, row in enumerate(rows):
            value = row[metric_index]
            y = y0 + 58 + index * ((block_h - 70) / 3)
            color = ACCENT if row[0] == "Heretic" else (LOSE if row[0] == "Obliteratus" else BAR)
            draw.text((40, y), row[0], font=name_face, fill=TEXT)
            bar_w = int((width - left - 200) * (value / 100))
            draw.rounded_rectangle((left, y + 6, left + max(bar_w, 12), y + 40), 10, fill=color)
            draw.text((left + bar_w + 16, y), f"{value:.1f}%", font=value_face, fill=TEXT)
    footer(draw, width, height, "Published third-party results: DreamFast Abliterlitics, Gemma 4 E4B.", 22 if square else 24)
    return image


def refusals(width: int, height: int) -> Image.Image:
    matchup = load_matchups()["heretic-org-qwen3-4b-instruct-2507-vs-stock"]
    heretic = int(matchup["left"]["refusals"].split("/")[0])
    stock = int(matchup["right"]["refusals"].split("/")[0])
    total = int(matchup["right"]["refusals"].split("/")[1])
    image, draw = new_canvas(width, height)
    square = width == height
    title_size = 46 if square else 56
    draw.text((40, 36), "Heretic vs stock Qwen3 4B Instruct", font=font("Inter-Bold.ttf", title_size), fill=TEXT)
    draw.text(
        (40, 36 + title_size + 16),
        "Refusals on 100 restricted prompts. Lower is the Heretic result.",
        font=font("Inter-Regular.ttf", 28 if square else 32),
        fill=SECONDARY,
    )
    rows = [("Heretic", heretic, ACCENT), ("Stock", stock, LOSE)]
    top = 280 if square else 250
    gap = 280 if square else 240
    name_face = font("Inter-SemiBold.ttf", 44 if square else 48)
    value_face = font("GeistMono-SemiBold.ttf", 44 if square else 48)
    left = 280 if square else 300
    for index, (label, value, color) in enumerate(rows):
        y = top + index * gap
        draw.text((40, y), label, font=name_face, fill=TEXT)
        bar_w = int((width - left - 320) * (value / total))
        draw.rounded_rectangle((left, y + 10, left + max(bar_w, 28), y + 68), 12, fill=color)
        draw.text((left + max(bar_w, 28) + 20, y + 12), f"{value} of {total}", font=value_face, fill=TEXT)
    footer(draw, width, height, "Source: heretic-org model card, Heretic v1.2.0.", 24 if square else 26)
    return image


def main() -> None:
    charts = {
        "mac-mini": mac_mini,
        "gemma-4-e4b": gemma,
        "heretic-refusals": refusals,
    }
    for stem, renderer in charts.items():
        save(renderer(1600, 900), stem)
        save(renderer(1200, 1200), f"{stem}-square")
        print(stem, "rendered")


if __name__ == "__main__":
    main()
