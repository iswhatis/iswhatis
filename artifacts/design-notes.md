# Design notes

Studied three public benchmark sites on 2026-12-29 and kept the IsWhatIs dark lab-notebook palette.

## Artificial Analysis — https://artificialanalysis.ai/

Observed from a 1440px screenshot and computed styles.

- Body text is 16px. The page title is much larger than section titles.
- Spacing is generous: a short intro, then cards with a clear heading, a one-line method note, and the chart.
- Color is mostly neutral. Accent color is reserved for the active filter and a few labels.
- Cards use a light border, modest radius, and little decoration.

Taken for IsWhatIs: 16px body minimum, a six-step type scale, more vertical space between sections, and green used only for the primary action, winners, and key numbers.

## Arena leaderboard — https://lmarena.ai/leaderboard

The live page was blocked by Cloudflare from this environment. The leaderboard text was read through Exa on 2026-12-29.

- The ranking is a numbered list: rank, model, score.
- A compact table repeats the same order with score, cost, and time.
- The top result is stated in one sentence before the full list.

Taken for IsWhatIs: rank plus model plus one score in the leaderboard tables, and a winner sentence at the top of matchups and the Mac mini write-up.

## Hugging Face Open LLM Leaderboard — https://huggingface.co/spaces/open-llm-leaderboard/open_llm_leaderboard

Observed from a 1440px screenshot of the archived Space.

- Search and filter chips sit above the table.
- The table is the product: rank, model, average, then metric columns.
- Top ranks use a small badge. Numeric cells stay aligned.
- Filters are a single row of chips, not a second navigation system.

Taken for IsWhatIs: shadcn Tabs for matchup filters, shadcn Table for leaderboards, a trophy badge on the winner row, and tabular numbers.

## What stayed the same

Dark background `#07090d`, accent `#3dff9a`, Inter and Geist Mono, first-person copy, and the source numbers.
