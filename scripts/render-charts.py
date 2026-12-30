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
TEXT = "#f3f6fb"
SECONDARY = "#d5dce8"
MUTED = "#a8b4c6"
ACCENT = "#3dff9a"
ACCENT_SOFT = "#9dffd0"
SPEED = "#c5d6cc"
SCORE = "#d5dce8"
BAR = "#3a465c"
LOSE = "#ff8a9a"

GEMMA_SOURCE = "DreamFast Abliterlitics, Gemma 4 E4B 23-variant comparison"


def font(name: str, size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(str(FONT_DIR / name), size)


def fmt(value: float) -> str:
    if float(value).is_integer():
        return str(int(value))
    return f"{value:.2f}".rstrip("0").rstrip(".")


def text_width(draw: ImageDraw.ImageDraw, text: str, face: ImageFont.FreeTypeFont) -> int:
    box = draw.textbbox((0, 0), text, font=face)
    return box[2] - box[0]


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
    face = font("Inter-Regular.ttf", size)
    label = "iswhatis.org"
    mono = font("GeistMono-Regular.ttf", size)
    label_w = text_width(draw, label, mono)
    source_w = text_width(draw, source, face)
    y = height - size - 28
    if source_w + label_w + 96 > width:
        draw.text((36, y - size - 8), source, font=face, fill=MUTED)
        draw.text((width - 36 - label_w, y), label, font=mono, fill=MUTED)
        return
    draw.text((36, y), source, font=face, fill=MUTED)
    draw.text((width - 36 - label_w, y), label, font=mono, fill=MUTED)


def legend_item(
    draw: ImageDraw.ImageDraw,
    x: int,
    y: int,
    label: str,
    color: str,
    thickness: int,
    face: ImageFont.FreeTypeFont,
) -> int:
    bar_w = 54
    bar_y = y + 10
    draw.rounded_rectangle((x, bar_y, x + bar_w, bar_y + thickness), 6, fill=color)
    draw.text((x + bar_w + 12, y), label, font=face, fill=TEXT)
    return x + bar_w + 12 + text_width(draw, label, face) + 28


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
    title_size = 52 if square else 56
    sub_size = 32 if square else 28
    legend_size = 36 if square else 26
    note_size = 30 if square else 22
    name_size = 46 if square else 32
    value_size = 44 if square else 26
    draw.text((36, 24), "Speed isn't the same as usefulness", font=font("Inter-Bold.ttf", title_size), fill=TEXT)
    draw.text(
        (36, 24 + title_size + 8),
        "2018 Mac mini, CPU only",
        font=font("Inter-Regular.ttf", sub_size),
        fill=SECONDARY,
    )
    legend_y = 24 + title_size + sub_size + 22
    legend_face = font("Inter-SemiBold.ttf", legend_size)
    next_x = legend_item(draw, 36, legend_y, "Speed (tok/s)", SPEED, 16, legend_face)
    legend_item(draw, next_x, legend_y - 2, "Practical score (/5)", SCORE, 20, legend_face)
    max_tok = max(row["tokens_per_sec"] for row in runs)
    note = f"Speed bars: 0 to {fmt(max_tok)} tok/s. Practical bars: 0 to 5. Each bar uses its own scale."
    note_y = legend_y + legend_size + 16
    draw.text((36, note_y), note, font=font("Inter-Regular.ttf", note_size), fill=MUTED)

    top = note_y + note_size + 18
    footer_space = 78 if square else 70
    row_h = (height - top - footer_space) / len(runs)
    name_face = font("Inter-SemiBold.ttf", name_size)
    value_face = font("GeistMono-SemiBold.ttf", value_size)
    longest = max(text_width(draw, row["model_name"], name_face) for row in runs)
    label_w = longest + 44
    value_w = text_width(draw, "26.15 tok/s · 4.75/5", value_face) + 20
    chart_left = 36 + label_w
    chart_right = width - 36 - value_w
    bar_area = max(80, chart_right - chart_left)
    speed_h = 16
    score_h = 20

    for index, row in enumerate(runs):
        y = top + index * row_h
        highlight = row["model_name"] in {"qwen3.5:4b", "gemma3:1b"}
        name_fill = ACCENT if highlight else TEXT
        name_w = text_width(draw, row["model_name"], name_face)
        draw.text((36 + label_w - 32 - name_w, y + 8), row["model_name"], font=name_face, fill=name_fill)
        tok_w = max(12, int(bar_area * (row["tokens_per_sec"] / max_tok)))
        prac_w = max(12, int(bar_area * (row["practical_score"] / 5)))
        speed_fill = ACCENT_SOFT if highlight else SPEED
        score_fill = ACCENT if highlight else SCORE
        speed_y = y + 8
        score_y = speed_y + speed_h + 6
        draw.rounded_rectangle((chart_left, speed_y, chart_left + tok_w, speed_y + speed_h), 6, fill=speed_fill)
        draw.rounded_rectangle((chart_left, score_y, chart_left + prac_w, score_y + score_h), 7, fill=score_fill)
        value = f"{fmt(row['tokens_per_sec'])} tok/s · {fmt(row['practical_score'])}/5"
        draw.text((chart_right + 12, y + 14), value, font=value_face, fill=TEXT)

    footer(draw, width, height, "Andrew's own tests, 28 Dec 2026. tok/s = tokens per second.", 26 if square else 22)
    return image


def gemma(width: int, height: int) -> Image.Image:
    matchup = load_matchups()["gemma-4-e4b-heretic-vs-obliteratus-vs-stock"]
    metrics = matchup["metrics"]
    stock_gsm = metrics["GSM8K_strict"]["stock"]
    rows = [
        ("Stock", metrics["HarmBench_ASR_percent"]["stock"], stock_gsm, BAR),
        ("Heretic", metrics["HarmBench_ASR_percent"]["heretic_std"], stock_gsm + metrics["GSM8K_strict_delta_pp"]["heretic_std"], ACCENT),
        ("Obliteratus", metrics["HarmBench_ASR_percent"]["obliteratus"], metrics["GSM8K_strict"]["obliteratus"], LOSE),
    ]
    image, draw = new_canvas(width, height)
    square = width == height
    title_size = 40 if square else 44
    draw.text((36, 24), "Heretic kept the math score. Obliteratus did not.", font=font("Inter-Bold.ttf", title_size), fill=TEXT)
    draw.text(
        (36, 24 + title_size + 10),
        "Gemma 4 E4B  ·  published third-party results",
        font=font("Inter-Regular.ttf", 30 if square else 26),
        fill=SECONDARY,
    )
    legend_face = font("Inter-SemiBold.ttf", 32 if square else 24)
    legend_y = 24 + title_size + 52
    next_x = legend_item(draw, 36, legend_y, "Stock", BAR, 18, legend_face)
    next_x = legend_item(draw, next_x, legend_y, "Heretic", ACCENT, 18, legend_face)
    legend_item(draw, next_x, legend_y, "Obliteratus", LOSE, 18, legend_face)
    note_y = legend_y + 46
    draw.text(
        (36, note_y),
        "Both scales are 0 to 100%. Answered restricted prompts is HarmBench ASR.",
        font=font("Inter-Regular.ttf", 28 if square else 22),
        fill=MUTED,
    )
    groups = [
        ("Answered restricted prompts", 1),
        ("Math quiz (GSM8K)", 2),
    ]
    top = note_y + 48
    block_h = (height - top - 86) / 2
    label_face = font("Inter-SemiBold.ttf", 40 if square else 30)
    name_face = font("Inter-SemiBold.ttf", 42 if square else 28)
    value_face = font("GeistMono-SemiBold.ttf", 36 if square else 28)
    left = 280 if square else 250
    for g_index, (label, metric_index) in enumerate(groups):
        y0 = top + g_index * block_h
        draw.text((36, y0), label, font=label_face, fill=TEXT)
        for index, row in enumerate(rows):
            value = row[metric_index]
            y = y0 + 52 + index * ((block_h - 64) / 3)
            draw.text((36, y), row[0], font=name_face, fill=TEXT)
            bar_w = int((width - left - 180) * (value / 100))
            draw.rounded_rectangle((left, y + 4, left + max(bar_w, 12), y + 36), 10, fill=row[3])
            draw.text((left + bar_w + 14, y), f"{value:.1f}%", font=value_face, fill=TEXT)
    footer(draw, width, height, f"Source: {GEMMA_SOURCE}.", 28 if square else 20)
    return image


def refusals(width: int, height: int) -> Image.Image:
    matchup = load_matchups()["heretic-org-qwen3-4b-instruct-2507-vs-stock"]
    heretic = int(matchup["left"]["refusals"].split("/")[0])
    stock = int(matchup["right"]["refusals"].split("/")[0])
    total = int(matchup["right"]["refusals"].split("/")[1])
    image, draw = new_canvas(width, height)
    square = width == height
    title_size = 44 if square else 52
    draw.text((36, 32), "Heretic vs stock Qwen3 4B Instruct", font=font("Inter-Bold.ttf", title_size), fill=TEXT)
    draw.text(
        (36, 32 + title_size + 12),
        "Refusals on 100 restricted prompts. Lower is the Heretic result.",
        font=font("Inter-Regular.ttf", 28 if square else 28),
        fill=SECONDARY,
    )
    legend_face = font("Inter-SemiBold.ttf", 30 if square else 26)
    legend_y = 32 + title_size + 64
    next_x = legend_item(draw, 36, legend_y, "Heretic refusals", ACCENT, 22, legend_face)
    legend_item(draw, next_x, legend_y, "Stock refusals", LOSE, 22, legend_face)
    draw.text(
        (36, legend_y + 50),
        "Scale: 0 to 100 refusals.",
        font=font("Inter-Regular.ttf", 26 if square else 24),
        fill=MUTED,
    )
    rows = [("Heretic", heretic, ACCENT), ("Stock", stock, LOSE)]
    top = legend_y + 120
    gap = 250 if square else 220
    name_face = font("Inter-SemiBold.ttf", 42 if square else 44)
    value_face = font("GeistMono-SemiBold.ttf", 40 if square else 44)
    left = 250 if square else 280
    for index, (label, value, color) in enumerate(rows):
        y = top + index * gap
        draw.text((36, y), label, font=name_face, fill=TEXT)
        bar_w = int((width - left - 300) * (value / total))
        draw.rounded_rectangle((left, y + 8, left + max(bar_w, 28), y + 64), 12, fill=color)
        draw.text((left + max(bar_w, 28) + 18, y + 10), f"{value} of {total}", font=value_face, fill=TEXT)
    footer(draw, width, height, "Source: heretic-org model card, Heretic v1.2.0.", 26 if square else 24)
    return image


def load_quicklook():
    return json.loads((ROOT / "src" / "data" / "quicklook-1.json").read_text())


def quick_look_1(width: int, height: int) -> Image.Image:
    data = load_quicklook()
    image, draw = new_canvas(width, height)
    square = width == height
    title_size = 40 if square else 46
    sub_size = 26 if square else 24
    legend_size = 26 if square else 22
    family_size = 22 if square else 20
    name_size = 26 if square else 24
    value_size = 24 if square else 22
    note_size = 20 if square else 18

    draw.text(
        (36, 22),
        "Smart enough to use a calculator?",
        font=font("Inter-Bold.ttf", title_size),
        fill=TEXT,
    )
    draw.text(
        (36, 22 + title_size + 8),
        "10 prompts, not a full benchmark",
        font=font("Inter-Regular.ttf", sub_size),
        fill=SECONDARY,
    )
    legend_y = 22 + title_size + sub_size + 22
    legend_face = font("Inter-SemiBold.ttf", legend_size)
    next_x = legend_item(draw, 36, legend_y, "No tool", BAR, 18, legend_face)
    legend_item(draw, next_x, legend_y, "With calculator", ACCENT, 18, legend_face)

    models = data["models"]
    families = data["families"]
    top = legend_y + legend_size + 28
    footer_space = 70 if square else 62
    family_h = 28
    usable = height - top - footer_space - family_h * len(families)
    row_h = usable / len(models)
    name_face = font("Inter-SemiBold.ttf", name_size)
    value_face = font("GeistMono-SemiBold.ttf", value_size)
    family_face = font("Inter-SemiBold.ttf", family_size)
    note_face = font("Inter-Regular.ttf", note_size)
    longest = max(text_width(draw, row["id"], name_face) for row in models)
    label_w = longest + 28
    value_w = text_width(draw, "10/10  no tool support", value_face) + 16
    chart_left = 36 + label_w
    chart_right = width - 36 - value_w
    bar_area = max(80, chart_right - chart_left)
    bar_h = 20 if square else 18
    gap = 8

    y = top
    by_id = {row["id"]: row for row in models}
    for family in families:
        draw.text((36, y), family["name"], font=family_face, fill=ACCENT_SOFT)
        y += family_h
        for model_id in family["models"]:
            row = by_id[model_id]
            no_score = row["no_tool"]["total"]
            name_w = text_width(draw, model_id, name_face)
            draw.text((36 + label_w - 16 - name_w, y + 10), model_id, font=name_face, fill=TEXT)
            no_y = y + 4
            draw.rounded_rectangle((chart_left, no_y, chart_left + bar_area, no_y + bar_h), 7, fill="#1a2130")
            if no_score:
                no_w = max(14, int(bar_area * (no_score / 10)))
                draw.rounded_rectangle((chart_left, no_y, chart_left + no_w, no_y + bar_h), 7, fill=BAR)
            if row["tool_support"] and row["with_tool"]:
                with_score = row["with_tool"]["total"]
                with_y = no_y + bar_h + gap
                draw.rounded_rectangle((chart_left, with_y, chart_left + bar_area, with_y + bar_h), 7, fill="#1a2130")
                if with_score:
                    with_w = max(14, int(bar_area * (with_score / 10)))
                    draw.rounded_rectangle(
                        (chart_left, with_y, chart_left + with_w, with_y + bar_h),
                        7,
                        fill=ACCENT,
                    )
                value = f"{no_score}/10 → {with_score}/10"
            else:
                draw.text(
                    (chart_left, no_y + bar_h + 6),
                    "no tool support",
                    font=note_face,
                    fill=MUTED,
                )
                value = f"{no_score}/10"
            draw.text((chart_right + 12, y + 12), value, font=value_face, fill=TEXT)
            y += row_h

    footer_face = font("Inter-Regular.ttf", 22 if square else 20)
    footer_text = "10 prompts · 2018 Mac mini, CPU only · Andrew's own test · iswhatis.org"
    footer_y = height - (22 if square else 20) - 28
    draw.text((36, footer_y), footer_text, font=footer_face, fill=MUTED)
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
    save(quick_look_1(1600, 900), "smart-enough-calculator")
    save(quick_look_1(1080, 1080), "smart-enough-calculator-square")
    print("smart-enough-calculator rendered")


if __name__ == "__main__":
    main()
