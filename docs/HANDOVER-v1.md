# DENTOPIA · Handover to Claude Code (6 Dec 2026)

Compiled from: `dentopia/` files (last modified 10 Oct 2026), kickoff thread "Phase 0+1 kickoff and posting rules" (10 Oct), project memory, project brief.
Rule for the reader: these are design docs, not running code. **No code repo, bot, Supabase project or Mini App build exists in project files.** Anything after 10 Oct 2026 = **UNKNOWN** (confirm with Ame).

---

## 1. Context (30-second read)

- **Product:** turn Telegram group @malaysiadental ("Malaysia Dental Locum/Vacancies/Offers") into a dental-only, verified database + locum marketplace. Owner: Simple Complex Ventures (SCV), Klang Valley. Solo operator: Ame.
- **Scope:** Malaysian dental industry ONLY. No GP/medical/pharmacy/aesthetics. Data model expansion-ready for SG/ID/BN (`country_code` everywhere).
- **Asset reality (audit, 25,721 msgs, Jul 2023 → Oct 2026):**
  - It is a **SUPERGROUP** (members post directly, 1,086 unique posters), not a broadcast channel. Project brief says "channel, ~2,800 members"; treat member count as unverified.
  - Median **256 listings/week**; Sep 2026 = 1,625/month; volume ~doubling YoY.
  - 81% locum vacancy · 13% permanent · <1% locum-available → demand board. Supply-side data = the moat to build.
  - 275 posters with ≥20 listings = 82% of volume → first paying-clinic list.
  - Rate norms: dentist RM35/hr or 35% whichever higher; DSA RM12/hr or RM100/day.
  - Gaps: rate missing 44%, state missing 77%, 35% multi-date posts, 95% expose phone/WhatsApp.
- **Monetisation:** free for posters + seekers. B2B pays (clinic boosts/subscriptions/lead bundles, supplier targeted reach). Sell ACCESS/REACH, never raw data.
- **Priority:** (1) MVP marketplace → (2) database capture of 8 segments → (3) monetise → (4) moat.

## 2. Decisions (locked — do not re-litigate)

| # | Decision | Source |
|---|---|---|
| D-1 | Member-facing copy (group, bot, Mini App, cards) = **professional simple English**. Privacy notice = **EN + BM** (PDPA s.7(3)). | Ame, 10 Oct |
| D-2 | **Rate number mandatory; amount = poster's choice.** Never flag/reject/comment on rate amount. "Negotiable" without a number → ask for number. RM35/35% shown as hint only. | Ame, 10 Oct |
| D-3 | Filters, simplest first: hashtags (now) → bot 🔎 Find Jobs buttons → Mini App search → 🔔 job alerts (`saved_searches`). | Ame, 10 Oct |
| D-4 | **✍️ Post Locum Here** intake topic: member posts any format → regex + Claude extract → standard card routed to 🦷 Locum Dentist / 🧑‍⚕️ Locum DSA / 💼 Permanent / 🙋 Available → raw post deleted → poster DM'd. Missing field → 1-tap fix buttons. Mini App form = secondary path. | Ame, 10 Oct |
| D-5 | Contact rule phased. **Phase A** (pre-bot): one WhatsApp line at end of post. **Phase B** (bot live): numbers stripped, contact via bot relay only. | Kickoff default, not objected |
| D-6 | Stack: **Supabase** (Postgres + Edge Functions/Deno + Storage, Singapore region) + **pg_cron** + **static Vite/React Mini App on cPanel**. One repo. No server. Make.com NOT used in Phase 1. Airtable not used. | Plan §2 |
| D-7 | Security: RLS ON, zero anon/authenticated policies; all data via Edge Functions with service_role after verifying webhook `secret_token` or Mini App `initData` HMAC (reject `auth_date` > 24 h). Anon key never shipped. | Plan §2 |
| D-8 | Listing refs: `V0001` locum vacancy · `P0001` permanent/part-time · `A0001` available. Card status edited in place (🟢 OPEN / 🔴 FILLED / ⚫ EXPIRED / ⚪ CANCELLED), never reposted. | Rules §D |
| D-9 | Money = `bigint` sen. Commission = `numeric(5,2)` percent (not money). Never floats. | Schema |
| D-10 | Classifier: Haiku-tier Claude model (`claude-haiku-5-5`), temperature 0, JSON-only. `approve` ≥0.85 conf & no flags · `reject` with R-code · else `review` (admin `/queue`). Every call → `moderation_log`. Send listing text only (no names/phones) to API. | Plan §6 |
| D-11 | Rejection codes R1–R10 (R8 duplicate set by system, never by model). | Rules §F |
| D-12 | Risk Flags internal-only, evidence-based, right of reply, admin-reviewed (defamation). | Brief + schema |

## 3. File map

```
/mnt/project-files/
├── ChatExport_2026-10-10.zip          Raw Telegram Desktop HTML export (82 MB). PII. NEVER commit.
├── .notes/inputs.md                   Export provenance notes
└── dentopia/
    ├── HANDOVER.md                    ← this file
    ├── CLAUDE.md                      ← drop into repo root
    ├── 01-posting-rules.md  (v1.2)    Topics, pinned rules (Phase A/B), card templates D1–D3, status D4,
    │                                  rate rules D5, hashtag vocab D6, filter levels §E, R1–R10 replies §F,
    │                                  compliance basis §G. card.ts must render EXACTLY these formats.
    ├── 02-phase0-1-plan.md  (v1.0)    Personas, journeys, architecture tree, bot flow, Mini App screens S1–S8,
    │                                  moderation pipeline + full classifier system prompt (§6.2),
    │                                  compliance register C1–C14, 14-day sprint.
    ├── schema.sql           (v1.0+)   588 lines. Full Supabase schema: enums, geo, profiles + segment detail
    │                                  tables, clinics/suppliers, PDPA tables, verifications, listings +
    │                                  listing_slots + interests + saved_searches, risk_flags, moderation_log,
    │                                  audit_log, orders stub, public_listings view, search_listings(),
    │                                  fn_expire_listings + cron, fn_erase_profile, RLS deny-all.
    │                                  Tested on local Postgres 16 on 10 Oct (eligibility, consent append-only,
    │                                  auto-expire, erasure, search). NOT yet run on Supabase (unknown).
    ├── audit.md                       Aggregate export stats (safe to share)
    ├── data/export.json               25,721 msgs converted (id,date MYT,from,text,...). PII (names, phones).
    │                                  Use ONLY for the intake eval set. NEVER commit / send raw to any API.
    └── tools/
        ├── html_to_json.py            Telegram HTML export → JSON (needs bs4)
        ├── deep_audit.py              Aggregates only; source of audit.md
        └── audit_export.py            Earlier audit script (result.json format)
```
Run tools with `python3 -I`.

## 4. Target architecture (to build — nothing exists yet)

```
dentopia/ (single GitHub repo — NOT CREATED / NOT ATTACHED as of 6 Dec)
├── CLAUDE.md
├── supabase/
│   ├── migrations/0001_init.sql        ← copy of schema.sql (+ fixes in §6)
│   ├── seed/my_districts.csv           ← TODO: ~160 MY districts → regions level 2 (target regions ≈ 176)
│   └── functions/                      Deno, `supabase functions deploy`
│       ├── _shared/
│       │   ├── db.ts                   service_role client
│       │   ├── tg.ts                   Bot API wrapper (sendMessage, editMessageText, deleteMessage)
│       │   ├── initdata.ts             Mini App initData HMAC-SHA256 verify
│       │   ├── card.ts                 listing → card text (rules §D) + hashtags (§D6) + topic routing
│       │   ├── copy.ts                 English UI strings; privacy notice EN+BM
│       │   └── moderate.ts             regex prefilter + Claude classifier (plan §6.2 prompt)
│       ├── bot/                        grammY webhook: /start, consent, segment, menus, apply relay,
│       │                               Post Locum Here intake, admin /queue /approve /reject /stats
│       ├── api/                        Mini App REST: profile, listings CRUD, search, interests, alerts
│       └── channel-sync/               publish/edit cards in topics; called by api, bot, cron
├── miniapp/                            Vite + React + @telegram-apps/sdk → static dist → cPanel https://app.<domain>/
│   └── src/screens/ Onboard Profile Post Search Detail MyListings Privacy
├── eval/                               intake extraction eval set (200 posts from export.json, REDACTED)
└── docs/ posting-rules.md, privacy-notice.en.md, privacy-notice.ms.md

Runtime
member post in ✍️ topic ─► bot (admin, privacy mode OFF) ─webhook─► fn bot ─► moderate.ts ─► Claude
                                                                     └─► card in role topic, delete raw, DM poster
user DM ─► bot ─► fn bot ─► Postgres
Mini App ─HTTPS+initData─► fn api ─► Postgres / moderate.ts
pg_cron */15m fn_expire_listings() ─► (pg_net, TODO) ─► fn channel-sync (edit status line)
pg_cron daily 17:00 UTC: APC expiry → verified→self_declared
Storage: private buckets verif/, evidence/ only
Secrets: TG_BOT_TOKEN, TG_WEBHOOK_SECRET, TG_CHANNEL_ID (=group chat id), ANTHROPIC_API_KEY
```

## 5. Status vs 14-day sprint (D1 Mon 12 Oct → D14 Sun 25 Oct 2026)

Sprint window has passed. Only Phase 0 docs are evidenced.

| Day | Task | Status |
|---|---|---|
| D0 | Topics, slow mode, anti-spam, announcement, pin rules v1.2 Phase A | UNKNOWN (Ame's manual task) |
| — | Export upload + audit | ✅ done 10 Oct |
| — | Posting rules v1.2, plan, schema (local PG16 tested) | ✅ done 10 Oct |
| D1 | BotFather bot + Mini App domain; Supabase project (SG); GitHub repo; bot admin in group | UNKNOWN — no repo attached, no secrets seen |
| D2 | Run migration, seed districts, eval set from 200 posts | NOT DONE in project files (no CSV, no eval set) |
| D3 | bot fn: webhook, /start, consent ×3, segment pick; privacy notice EN+BM draft | NOT STARTED (no code) |
| D4 | Mini App scaffold, initData verify, S1 Onboard ×8 segments | NOT STARTED |
| D5 | S2/S3 post forms, card.ts, DB error → plain English | NOT STARTED |
| D6 | moderate.ts + moderation_log + /queue /approve /reject; ≥18/20 correct | NOT STARTED |
| D7 | channel-sync publish/edit; soft launch (5 clinics/locums) | NOT STARTED |
| D8 | Apply relay (deep link, accept/decline, contact exchange, 24h/72h timers) | NOT STARTED |
| D9 | My Listings, Filled/Cancel/Repost, expiry→card edit; intake DRY-RUN | NOT STARTED |
| D10 | Bot Find Jobs + Mini App S4/S5 on search_listings() (<1 s) | NOT STARTED |
| D11 | Job alerts (≤5 DMs/day/user); S7 privacy self-serve, /delete_me | NOT STARTED |
| D12 | Intake dry-run review ≥90% field accuracy on ~150 real posts; bug bash; /stats | NOT STARTED |
| D13 | Open ✍️ Post Locum Here, close job topics, pin Phase B, DM top 20 posters | NOT STARTED |
| D14 | Week-1 metrics; Phase 2 backlog | NOT STARTED |

Re-baseline: treat "D1" as the day the repo + bot + Supabase exist. Critical path unchanged: D1 → D3 → D5 → D6 → D7. Slip rule: ship bot Find Jobs before Mini App search; never cut moderation.

## 6. Known defects / inconsistencies in the docs (fix during build)

| # | Where | Issue | Fix |
|---|---|---|---|
| F1 | plan §4 bot flow, §5 S1/S2/S8 | Leftover BM strings: "Anda siapa?", "Lengkapkan profil", "Simpan / Save", "Pagi/Petang/Malam/Sehari", "Laporan sulit…" | English only (D-1): "Who are you?", "Complete profile", "Save", Morning/Afternoon/Evening/Full day, "Confidential, admin-reviewed" |
| F2 | plan §4 admin cmds `/reject ref R1–R8`; schema `rejection_code` comment R1..R8 | Codes are R1–R10 | Use R1–R10; add `check (rejection_code ~ '^R([1-9]|10)$')` |
| F3 | plan §6.2 prompt, check 5 (hoax_risk) | Garbled duplicated line after "Only check that a number is present;" | Clean to one sentence; keep "never judge rate amount" |
| F4 | kickoff reply (pre-feedback) said "moderation flags rates outside market range" | Superseded by D-2 | No rate-bound check anywhere |
| F5 | schema `fn_expire_listings()` | Only updates status; nothing tells channel-sync to edit the card | Add pg_net call to `channel-sync`, or have channel-sync poll `status='expired' and card not yet edited` (add `card_synced_at`) |
| F6 | schema `search_listings()` returns `setof listings` | Includes `raw_text`, poster_id etc. | API must project to `public_listings` fields only; or change return type |
| F7 | plan §2 diagram says "@malaysiadental channel" | It's a supergroup with forum topics | Cards post to group topics via `message_thread_id`; store `topic_thread_id` |
| F8 | schema `lang` enum ('ms','en') | UI is English-only | Keep enum (privacy notice versions BM+EN); no UI language step |
| F9 | Districts seed | `seed/my_districts.csv` doesn't exist | Build from official DOSM/JUPEM district list; verify count |
| F10 | Plan says classifier model "Haiku-tier e.g. claude-haiku-5-5" | Check current model id + price before coding | Verify via Anthropic docs/console |

## 7. Open items / placeholders (need Ame)

- `@DentopiaBot` real username · `@DentopiaAdmin` real handle · `[privacy link]` URL · Mini App domain `app.<domain>`.
- Group chat id + topic thread ids for: ✍️ Post Locum Here, 🦷, 🧑‍⚕️, 💼, 🙋, 🔎, 📚, 💬, 📌.
- Supabase project ref/URL (Singapore), GitHub repo name, cPanel deploy method (FTP/Git).
- Privacy notice text EN + BM (DPO contact = Ame initially; processors disclosed: Supabase, Anthropic, Telegram).
- Whether Phase A rules were pinned / topics enabled, and what changed in the group since 10 Oct.
- Current member count (brief says ~2,800; unverified).
- Whether Ame wants the 10 Oct sprint re-dated (recommend: yes, from repo creation day).

## 8. Next tasks for Claude Code (in order)

1. **Repo bootstrap:** create repo layout (§4), copy `schema.sql` → `supabase/migrations/0001_init.sql`, apply fixes F2, F5, F6. `supabase init`, local `supabase start`, run migration, re-run rule tests (eligibility, consent append-only, expiry, erasure, search) as SQL test file.
2. **Seed** `my_districts.csv` (F9) → assert regions ≈ 176.
3. **Eval set:** sample 200 posts from `data/export.json` (stratified: GDP/DSA/specialist/permanent/multi-date/no-rate), **redact phones/names/wa.me before storing**, hand-label expected `normalised` JSON. Target ≥90% field accuracy (role, date, time, rate, state).
4. `_shared/moderate.ts` + `card.ts` with unit tests (card snapshot = rules §D exactly; hashtags §D6; routing to topics).
5. `bot` fn: webhook secret, /start, consent ×3 (append to consent_log with notice version), segment pick, menus.
6. Intake handler in **dry-run** (log to moderation_log only) → measure on live traffic.
7. `api` fn + initData verify → Mini App S1 Onboard → S2/S3 → S4 Search → S6 → S7.
8. `channel-sync` + apply relay + expiry sync + job alerts.
9. Go-live gate for Phase B: dry-run accuracy ≥90%, zero P1 bugs, Ame approval.

## 9. Hard rules (compliance + money) — enforce in code

- No patient data ever: MyKad regex `\d{6}-\d{2}-\d{4}` → hard reject R4; classifier `patient_data` → reject. (PDPA 2010 s.40)
- Consent: 3 separate opt-ins (platform_use required; marketing, third_party_sharing default OFF); `consent_log` append-only. (PDPA s.6, s.43)
- Privacy notice EN + BM, versioned + hashed. (PDPA s.7(3))
- Self-serve rights: export JSON (s.43A as amended 2024), erasure via `fn_erase_profile`, DSR 21-day due (s.31/s.35).
- Breach runbook: Commissioner ≤72 h, users ≤7 days if significant harm (PDPA Amendment 2024 s.12B + 2025 guideline).
- Students/GAP never offered as practising dentists; dentist availability needs APC covering dates (Dental Act 2018, Act 804) — DB trigger enforces.
- Clinics: KKM Act 586 reg no. captured; ✅ badge only after Phase 2 check.
- No race/religion/gender/marital requirements (Employment Act 1955 s.69F); language requirements OK.
- Rate amount never policed (Competition Act 2010 s.4 — no collective rate setting).
- Phones never in public cards (Phase B). `public_listings` view only for public reads.
- Money: integer sen; SST + e-Invoice fields already in `orders` (Phase 3).
- Telegram: bot only DMs users who started it; respect ~30 msg/s global; alerts ≤5/day/user.

---

## Next 3 Actions
1. **Ame:** create GitHub repo + attach to Claude Code; create bot (BotFather) + Supabase project (Singapore); put secrets in Supabase function secrets. Fill §7 placeholders.
2. **Claude Code:** tasks §8.1–8.3 (repo bootstrap + migration + fixes, district seed, redacted eval set).
3. **Claude Code:** `moderate.ts` + `card.ts` + bot `/start`/consent, then intake dry-run.

## Risks
- Docs are 8 weeks old; group may have changed (topics/rules state unknown) → confirm before coding routing.
- `data/export.json` + zip hold member PII → never commit, never paste raw into prompts/API.
- Supabase free tier pauses after ~7 days idle → keep bot traffic or upgrade at first revenue.
- Classifier misreads Manglish/BM → low confidence goes to review, never auto-reject.
- Solo operator bottleneck on `/queue` + verification approvals.

## KPIs affected
Listings/week (baseline 256) · % posts with rate (56–58% → ≥95%) · % with state+district (23% → ≥95%) · Locums Available/week (~0.5 → ≥20) · job-alert users (0 → ≥200) · % auto-approved (≥80%) · fill rate (≥40%) · running cost (≤RM10/month).
