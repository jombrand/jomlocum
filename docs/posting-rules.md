# Posting rules v2.0 (Phase B: bot live)

`supabase/functions/_shared/card.ts` must render these formats exactly (snapshot test in `tests/shared.test.ts`).

## A. Topics
| Topic | Who posts | Content |
|---|---|---|
| 📌 Rules & How to Post | admin | pinned rules (`copy.ts PINNED_RULES`) |
| ✍️ Post Locum Job Listings | **members** | any format → bot converts to a card, deletes the raw post |
| 🦷 Find Dentist Locum Jobs | bot | V cards (dentist) |
| 🧑‍⚕️ Find DSA Locum Jobs | bot | V cards (DSA) |
| 🙋 View Locum Listings | bot | A cards (dentists / DSAs available for locum) |
| 💼 Post Hiring Ads (Dental) | **members** | hiring ads in any format → bot converts to a P card, deletes the raw post |
| 📋 View Hiring Listings | bot | P cards (permanent / part-time, both roles) |
| 📅 Dental Events | bot | E cards + pinned "Upcoming events" calendar |

## B. What a post needs
role · date(s) + time (locum) · state/area · **rate as a number** · clinic name · contact name.
Missing → bot asks with buttons. Phone numbers, links and emails are removed (contact goes through the bot).

## C. Refs
`V0001` locum vacancy · `P0001` permanent/part-time · `A0001` locum available · `E0001` event. Never reused.

## D. Card formats (HTML parse mode)
### D1 Locum vacancy
```
<b>🦷 DENTIST LOCUM</b> · <code>V0123</code>
<b>🟢 OPEN</b>

🏥 Klinik Pergigian Senyum ✅          (✅ = clinic verified)
📍 Puchong, Petaling, Selangor          (area, district, state; duplicates dropped)
📅 Sat 12 Dec 2026 · 9:00 AM–6:00 PM
      Sun 13 Dec 2026 · Full day        (max 6 lines, then "+N more dates")
💰 RM40/hr or 40% (whichever is higher)
👤 Contact: Dr Lim
📋 <requirements>                        (optional)
📝 <notes>                               (optional)
⭐ 4.8 (12 reviews)                       (if any)

#locum #dentist #selangor #petaling #dec2026 #v0123
[✋ Apply → t.me/<bot>?start=apply_V0123] [🔎 More jobs → web]
```
DSA: header `🧑‍⚕️ DSA LOCUM`. Permanent: `💼 HIRING · DENTIST|DSA`, date line `📅 Permanent / part-time`, tag `#hiring`.
### D2 Available
Header `🙋 DENTIST|DSA AVAILABLE`, first line `👤 <name> ✅ APC verified`, button `📩 Contact this locum` (clinics only).
### D3 Event
```
<b>📅 DENTAL EVENT</b> · <code>E0001</code>

<b>Title</b>
🏢 Organiser
🗓 Sun 10 Jan 2027 · 9:00 AM            (MYT)
📍 Venue, State | 💻 Online
🎟 Free | RM450
🎓 6 CPD points
#event #selangor #e0001
```
### D4 Status (edited in place, never reposted)
🟢 OPEN · 🔴 FILLED · ⚫ EXPIRED · ⚪ CANCELLED. Non-open cards keep only the "See open jobs" button.
### D5 Rate
Number mandatory; amount never judged. Hint only: dentist RM35/hr or 35% whichever higher; DSA RM12/hr or RM100/day.
Units: /hr /day /session /month or %. Stored as integer sen + `numeric(5,2)` percent.
### D6 Hashtags
kind (`#locum #hiring #available`) · role (`#dentist #dsa`) · `#<state>` · `#<district>` · `#<specialty>` · `#<mon><yyyy>` (max 3) · `#<ref>`.

## E. Finding jobs (simplest first)
hashtags in the group → bot 🔎 Find Jobs (role → state → list + Apply) → web/Mini App filters (role, type, state, district, date, rate sort, text) → 🔔 alerts (role + state/district + optional min RM, ≤5 DMs/day).

## F. Rejection codes
| Code | Meaning | Who |
|---|---|---|
| R1 | not dental (GP, pharmacy, aesthetics, unrelated) | rules/model |
| R2 | spam, ads, links, investment | rules/model (+strike) |
| R3 | missing details (normally handled by fix buttons) | system |
| R4 | patient data / IC numbers (PDPA) | rules (+strike) |
| R5 | race/religion/gender/marital requirement (language OK) | rules/model |
| R6 | student/GAP offered as practising dentist (Act 804) | model/DB |
| R7 | misleading / scam risk | model/admin |
| R8 | duplicate of an open listing | **system only** |
| R9 | abusive language | rules (+strike) |
| R10 | not a listing (chat/question) | rules/model |
3 strikes (R2/R4/R9) → banned from the group + join requests auto-declined.

## G. Compliance basis
PDPA 2010 s.6, s.7(3), s.40 · PDP Regulations 2013 reg.3 · Dental Act 2018 (Act 804) · Private Healthcare Facilities & Services Act 1998 (Act 586) · Employment Act 1955 s.69F (discrimination) · Competition Act 2010 s.4 · Defamation Act 1957.
