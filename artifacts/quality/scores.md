# Quality scores

Measured on 2026-12-29 against a local production build (`next build` + `next start`) at `http://127.0.0.1:3000`.

## Lighthouse

| Page | Form | Performance | Accessibility | Best Practices | SEO |
| --- | --- | ---: | ---: | ---: | ---: |
| `/` | mobile | 98 | 100 | 100 | 100 |
| `/` | desktop | 100 | 100 | 100 | 100 |
| `/matchups` | mobile | 100 | 100 | 100 | 100 |
| `/matchups` | desktop | 100 | 100 | 100 | 100 |
| `/andrews-tests/mac-mini-2018` | mobile | 99 | 100 | 100 | 100 |
| `/andrews-tests/mac-mini-2018` | desktop | 100 | 100 | 100 | 100 |

All four categories are at least 95. Reports: `lighthouse-*.report.json` and `lighthouse-*.report.html`.

## axe-core

axe-core 4.14.1, tags `wcag2a`, `wcag2aa`, `wcag21aa`, viewport 1440×900.

| Page | Violations |
| --- | ---: |
| `/` | 0 |
| `/matchups` | 0 |
| `/andrews-tests` | 0 |
| `/andrews-tests/mac-mini-2018` | 0 |
| `/submit` | 0 |
| `/sponsor` | 0 |

JSON: `axe/*.json` and `axe/summary.json`.

## Code health

- `tsc --noEmit`: passed
- `npm run lint`: passed
- `npm run build`: passed

## Links

- Linkinator crawl of `http://127.0.0.1:3000`, recursive, skipping `https://iswhatis.org`: 57 links, 0 broken. See `linkinator-all.txt`.
- Production metadata URLs such as `https://iswhatis.org/matchups/opengraph-image` currently 404 because this branch is not merged. The same routes return `200 image/png` on the local production build.
- Direct checks of source URLs: 33 returned HTTP 200. `omlx.ai` and `mustafa.net` returned Cloudflare 403 to this checker; Exa fetched both pages and they are still published. Resend API URLs in server code are not page links.
