# Session handover · LocumJom DENTAL (as of 10 Dec 2026)

Sister product: GP / medical → repo `jombrand/jomlocum-gp` (own session). Keep one Claude session per product.

## Live
| Thing | Value |
|---|---|
| Web | https://dental.locumjom.com (GitHub Pages, `.github/workflows/pages.yml`, deploys on push to `web/**`) |
| Group | @malaysiadental (id -1001247082439), ~3,130 members |
| Bot | @JomLocumBot |
| Supabase | project `zrfgvwlnnnfthlpajldr` (Tokyo, free tier) · functions bot / api / cron |
| Admins | 45819230 (owner) · 1988855091 (anis) |
| Cron | jl-tick */15 · jl-daily 01:00 MYT · jl-weekly Mon 09:00 MYT · jl-housekeeping Sun · jl-backup 1st of month |
| Latest | D-58 two-way reports + community notices (code+tests ready, NOT deployed; needs migration 0022 + deploy bot/api/cron + setup&phase=group; Deno e2e unrun here) · D-57 strike review + instant spam ban (code ready, deploy pending owner OK 13 Dec) · D-53 no admin verification (numbers self-declared → job providers) · D-54 disclaimer + privacy notice v3. Tests: 19 SQL green; Deno not run 10 Dec (no deno in container) |

## How to operate (Claude)
- `source scripts/ops.sh` → `q "<sql>"`, `post <job>` (cron fn: tick, daily, weekly[&preview=1], backup, resume_stuck, setup&phase=…, selftest, invite = join invite to admin DMs), `deploy bot api cron`.
- Supabase token = environment network secret on `api.supabase.com` (never in code/chat).
- `./scripts/test_all.sh` before every deploy (`service postgresql start` if down).
- Owner rules: ask before prod deploys, live-group posts, bulk deletes, real member data. Pushing `web/**` to main = prod web deploy.

## Open items
- Owner: domain locumjom.com auto-renew OFF by choice → renew manually (calendar reminder before expiry).
- First weekly digest posts Mon 14 Dec 09:00; first survey answers → weekly stats.
- KIV: featured-listing revenue test (D-52 idea 6).
- KIV: Chairside partner API (D-55): inbound-only if ever reopened.
