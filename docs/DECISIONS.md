# Decisions log (v2 · 6 Dec 2026)

v1 decisions D-1…D-12 in `HANDOVER-v1.md` stay locked unless changed below.

| # | Decision | Why |
|---|---|---|
| D-13 | Product name **JomLocum** (web app + Mini App + bot); Telegram group stays **@malaysiadental**. Repo `jomlocum`. | Owner brief 6 Dec. |
| D-14 | Topics per owner: 📌 Rules · ✍️ Post Locum Job Listings · 🦷 Find Dentist Locum Jobs · 🧑‍⚕️ Find DSA Locum Jobs · 💼 Post Hiring Ads (Dental) · 📅 Dental Events. Locum-available posts (A refs) route to the Dentist/DSA topic of the role, tagged `#available` (no separate 🙋 topic). | Owner listed 5 channels; fewer topics = easier browsing. |
| D-15 | ✍️ Post Locum Job Listings and 💼 Post Hiring Ads (Dental) are open to members (see D-26/D-27); all other topics **closed** (bot/admin only). General topic closed + hidden. Bot deletes stray member messages as a safety net. | "No spam, standardised posts." |
| D-16 | Group = **public** (anyone can view) + **Approve new members** ON. Bot screens every join request: spam name/bio/bot → decline; others → DM role pick + tap-the-🦷 captcha → approve. "None of these" → decline with web link. Unanswered requests expire in 24 h. | Owner reqs 1.4 + 1.5. |
| D-17 | **One identity = Telegram user** across group, bot, Mini App and browser (Login Widget). No passwords/email auth. | Users stay on Telegram; zero sign-up friction. |
| D-18 | Posters who complete a post in the group are published at once with consent **by conduct** (pinned notice + posting), logged `basis='conduct'`. Anything else (apply, alerts, profile) needs explicit 3-step consent. | Non-tech posters; PDP Regulations 2013 reg.3 allows any recordable form. **Confirmed by owner 7 Dec 2026.** |
| D-19 | Incomplete posts → draft + "Finish my post" deep link → 1-tap buttons (role, type, state) / short typed answers (rate, date, clinic) in DM → publish. | Plan D-4; deep link is the only way to DM a user who never started the bot. |
| D-20 | Apply relay: applicant → poster DM with Accept/Decline; on accept both get each other's phone/@username. Phone collected with Telegram's "Share my number" button. | Phase B contact rule; one tap for non-tech users. |
| D-21 | Reviews: two-way 1–5 stars after an accepted job's last date (cron prompts both); comments admin-moderated; aggregates on profiles/orgs. | Owner: "give applicants review"; defamation control. |
| D-22 | Verification MVP = registration number + admin check against MDC / KKM (Act 586) / SSM registers via `/queue`. Document upload = Phase 2. APC expiry auto-downgrades nightly. | Verified DB is the monetisation asset; keep MVP lean. |
| D-23 | Events calendar: submitted via web form (bot `/event` opens it) → admin approve → card in 📅 topic + auto-pinned "Upcoming events" message refreshed daily. | Owner req 1.3 + event-organiser monetisation. |
| D-24 | Telegram via raw Bot API (no grammY); Mini App via `telegram-web-app.js` (no `@telegram-apps/sdk`). | Fewer deps, testable. |
| D-25 | DB access via postgres.js on `SUPABASE_DB_URL` (not supabase-js/PostgREST). | Enables real-Postgres e2e tests without Docker; RLS deny-all unchanged. |
| D-26 | Topic renames (owner, 7 Dec 2026): Post Locum Job Listings · Find Dentist Locum Jobs · Find DSA Locum Jobs · Post Hiring Ads (Dental). Hiring posting topic (`hiring_post`) open to members: same intake, default kind = permanent (a post that says "locum" still routes to the locum topic); raw post deleted. Existing topics renamed by `setup_telegram.ts` (editForumTopic). | Topic names say what to do; "Post Hiring Ads" implies members post there. |
| D-27 | Added view topics (owner, 7 Dec 2026): 🙋 View Locum Listings (A cards: locums available, supersedes D-14's "A cards in role topic") and 📋 View Hiring Listings (P cards). Posting and viewing are split: members post in ✍️ / 💼, read in 🦷 / 🧑‍⚕️ / 🙋 / 📋. Topic keys: intake, hiring_post (open) · dentist, dsa, locums, hiring, events, rules (closed). | Clinics need a clean list of available locums; hiring feed stays free of raw posts. |
| D-28 | Web access needs verification details (owner, 7 Dec 2026): full name, roles (multi-select: dentist, DSA, clinic owner, supplier) + years of experience per role, current workplace, phone (MY, stored +60…), email, MDC no. (required for GDP/specialist dentists; queued for admin check). Browsing jobs/events stays public; every other web screen is gated until submitted. Rules in SQL `fn_submit_details`; extra roles in `profile_roles`; `profiles.role` = primary (dentist > DSA > clinic > supplier); triggers use `fn_has_role` so a dentist-clinic owner can both apply and post. Phone/email/name editable only via `/me/details`. Telegram-only users (bot) are not forced through this form. Privacy notice v2 (EN/BM) lists the new fields (PDPA 2010 s.7). | Verified, detailed database = monetisation asset; one form, one time. |
| D-29 | Topics v3 (owner, 7 Dec 2026). Member-open: ✍️ Post Locum Job Listings · 💼 Post Hiring Ads · 🙋 Available to Work (Promote Yourself) · 🛍 Suppliers New Catalog & Promos (admin approval, links kept after approval, ref S0001). Bot-only: 📰 Locum & Vacancies (mirror of every V + P card, edited together) · 🦷 Find Dentist Locum Jobs · 🧑‍⚕️ Find DSA Locum Jobs · 📋 View Hiring Listings ("💼 HIRING <ROLE>") · 📅 Dental Events (legacy "Dental Courses & Events" closed, merged). Copy-paste templates pinned in each open topic (`copy.ts TEMPLATES`, tap-to-copy). A cards ("🙋 AVAILABLE TO WORK · ROLE") live in 🙋. Existing topics adopted by name (`tg_topic_seen`) instead of duplicated. | Owner topic plan; templates raise parse accuracy for non-tech posters. |
| D-30 | Owner rulings on the Nov 2026 backfill (7 Dec 2026): gender preference in a job ad (e.g. "Female DSA") is allowed and treated as a normal listing; R5 now covers race / religion / marital status only. Clinic for sale / takeover ads → admin review (not R10). "KP" = Klinik Pergigian. "Pembantu klinik gigi" / "pembantu perawat pergigian" = DSA. "Valid APC needed" kept as a requirement note on the card. R8 duplicate guard matches poster + role + first date + clinic + area. | Owner decision; reflects dental hiring practice. |

## Fixes vs v1 docs
| # | Fix |
|---|---|
| F2 | `rejection_code` check `^R([1-9]|10)$` ✅ |
| F5 | status change nulls `card_synced_at`; cron re-renders dirty cards ✅ |
| F6 | `search_listings()` returns `public_listings` rows only ✅ (test T9) |
| F7 | supergroup topics via `message_thread_id`; ids in `tg_topics` (written by `setup_telegram.ts`) ✅ |
| F9 | `my_districts.csv` 16 states/FT + 160 districts = 176 regions ✅ (verify names vs DOSM before launch) |
| F10/F11 | Model `claude-haiku-5-5` ($0.10/$0.50 per MTok). Haiku 5.5 returns 400 on non-default `temperature` → determinism via `effort: low`, thinking off, JSON-schema output. |
| F12 | v1 `schema.sql`, `01-posting-rules.md`, `02-phase0-1-plan.md` were not uploaded → schema + rules rebuilt from HANDOVER spec (this repo is now the source of truth). |
