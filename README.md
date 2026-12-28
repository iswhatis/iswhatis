# IsWhatIs

Real local LLM speeds on real hardware. No hype—just what actually runs.

IsWhatIs (`iswhatis.org`) is a sourced benchmark database and instant device matcher for local LLMs under 10B parameters.

## Local development

```bash
npm install
npm run dev
```

Without `POSTGRES_URL` or `DATABASE_URL`, public pages read the 76 verified speed runs from `src/data/seed-entries.json` plus `src/data/expanded-entries.json`. Eval-only records stay on `/matchups`. Writes stay in memory for the current process so preview still works.

## Database

```bash
# Requires POSTGRES_URL or DATABASE_URL
npm run db:seed
```

`src/db/init.ts` creates tables if missing and seeds entries and matchups with `ON CONFLICT (id) DO NOTHING`.

On deploy, `npm run build` runs `next build` and then `node scripts/migrate.mjs`, which applies every `migrations/*.sql` file in order. `migrations/002_variants_and_matchups.sql` adds `variant_type` and the `matchups` table. After migrate, run `npm run db:seed` if you want the 22 new speed rows and 13 matchups inserted into Postgres.

## Environment

| Variable | Purpose |
| --- | --- |
| `POSTGRES_URL` or `DATABASE_URL` | Postgres connection |
| `ADMIN_TOKEN` | Bearer token for `/api/admin/*` |
| `RESEND_API_KEY` | Optional Resend API key |
| `RESEND_AUDIENCE_ID` | Optional Resend audience for newsletter signups |
| `RESEND_FROM_EMAIL` | Optional from address for inquiry mail |
| `OWNER_EMAIL` | Sponsor inquiry notification |
| `BOT_EMAIL` | Sponsor inquiry notification |

## Admin API

All admin routes require `Authorization: Bearer <ADMIN_TOKEN>`.

- `GET /api/admin/queue`
- `POST /api/admin/approve` `{ id, action: "approve" \| "reject" }`
- `GET /api/admin/stats`
- `GET /api/admin/searches`
- `GET /api/admin/sponsors`
- `POST /api/admin/sponsors`
