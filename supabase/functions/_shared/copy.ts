// Member-facing copy: professional simple English (D-1). Privacy notice: EN + BM (PDPA 2010 s.7(3)).
export const NOTICE_VERSION = "2026-12-v4";

/** Sister group (owner 10 Dec: always cross-market the other LocumJom group). */
export const SISTER = { name: "GP LocumJom", group: "malaysiaGP", bot: "GPLocumJomBot", web: "https://gp.locumjom.com" } as const;
export const SISTER_LINE = `🩺 GP / medical jobs? Join <b>${SISTER.name}</b>: @${SISTER.group}`;

export const R_REPLY: Record<string, string> = {
  R1: "This group is for dental jobs only (dentists and dental surgery assistants). GP / medical jobs go to GP LocumJom: @malaysiaGP",
  R2: "Advertising, promotions and links are not allowed here. Supplier promos go in 🛍 Suppliers New Catalog &amp; Promos; events in 📅 Dental Events.",
  R3: "Your post is missing some details. Please add the role, date, location and rate.",
  R4: "Please do not share patient details or identity card numbers. Your post was removed to protect privacy.",
  R5: "Job requirements cannot be based on race or religion. Language, gender and marital preferences are fine and are shown on the card.",
  R6: "Dental students and GAP/NDOP graduates cannot be offered as practising dentists.",
  R7: "Your post looks unclear or risky. An admin will contact you if needed.",
  R8: "This looks like a repeat of a listing that is still open. Please edit your existing listing instead.",
  R9: "Please keep posts respectful.",
  R10: "This topic is for job listings only. For questions, message the bot or the admin.",
};

export const FIELD_PROMPT: Record<string, string> = {
  role: "Who do you need?",
  kind: "What type of post is this?",
  state: "Which state is the clinic in?",
  rate: "Please type the rate as a number. Examples: RM40/hr · RM350/day · 35% · RM40/hr or 35% whichever higher",
  date: "Which date(s)? Example: 12 Dec, 13 Dec 9am-6pm",
  clinic: "What is the clinic name? Type any name, e.g. Klinik Pergigian Ceria.",
};

export const RATE_HINT = "Common locum rates in the group: dentist RM35/hr or 35% (whichever higher), DSA RM12/hr or RM100/day. The amount is your choice.";

export const WELCOME = `Welcome to <b>Dental LocumJom</b> (@malaysiadental) – free locum and jobs service for Malaysian dentistry.

Free for dentists, DSAs and clinics.
• Find locum jobs near you
• Get alerts for jobs that match you
• Post a job in one message

${SISTER_LINE}`;

export const PRIVACY_SHORT = `<b>Privacy notice / Notis privasi</b>
We collect your Telegram ID, the profile details you give us and your posts to run this job service. Your phone number is shared only with a clinic or locum you accept. A CV you upload is shared only with posters you apply to. You can export or delete your data any time with /privacy.
Kami mengumpul ID Telegram, butiran profil yang anda berikan dan siaran anda untuk menjalankan perkhidmatan pekerjaan ini. Nombor telefon anda hanya dikongsi dengan klinik atau locum yang anda terima. Anda boleh eksport atau padam data anda pada bila-bila masa melalui /privacy.
Full notice / Notis penuh: {privacy_url}`;

export const CONSENT_Q: Record<string, string> = {
  platform_use: "Do you agree to the privacy notice so we can run your account? (required)",
  marketing: "May we send you occasional news about dental events and offers? (optional)",
  third_party_sharing: "May we share your name, role and area with dental suppliers and event organisers? Your phone number is never shared. (optional)",
};

export const SEGMENTS = [
  { key: "gdp", role: "dentist", label: "🦷 Dentist (GDP)" },
  { key: "specialist", role: "dentist", label: "🎓 Dental specialist" },
  { key: "locum_dsa", role: "dsa", label: "🧑‍⚕️ Dental surgery assistant" },
  { key: "clinic_provider", role: "clinic", label: "🏥 Clinic owner" },
  { key: "clinic_manager", role: "clinic", label: "🗂 Clinic manager" },
  { key: "dental_student", role: "dentist", label: "📚 Dental student" },
  { key: "gap_ndop", role: "dentist", label: "📘 GAP / NDOP graduate" },
  { key: "supplier", role: "supplier", label: "📦 Supplier / solution provider" },
  { key: "event_organiser", role: "supplier", label: "🎤 Event organiser" },
] as const;

export const PINNED_RULES = `<b>📌 How Dental LocumJom works</b>

<b>Clinics / employers</b>
• Locum openings → <b>✍️ Post Locum Job Listings</b>
• Permanent / part-time jobs → <b>💼 Post Hiring Ads</b>
🦷 / 🧑‍⚕️ / 📋 are view-only: the bot posts the checked listings there.
Posted in the wrong topic? The bot moves it to the right one.
Copy the pinned template in each topic, fill it in, send. The bot turns it into a standard card within seconds and asks you if anything is missing.

<b>Dentists &amp; DSAs</b>
• Find locum jobs → 🦷 Find Dentist Locum Jobs · 🧑‍⚕️ Find DSA Locum Jobs
• Permanent / part-time jobs → 📋 View Hiring Listings
• Free for a locum? → <b>🙋 Available to Work (Promote Yourself)</b>
Tap ✋ Apply on any card. The clinic gets your profile and shares contact details when they accept. Turn on 🔔 Job Alerts in the bot to get matching jobs by DM.

<b>Suppliers &amp; partners</b>
New catalogues and promos → <b>🛍 Suppliers New Catalog &amp; Promos</b> (admin approves before it appears).
Courses, CPD and events → <b>📅 Dental Events</b> (admin approves before it appears).

<b>Rules</b>
1. Dental only. No pharmacy or aesthetics posts. GP / medical jobs → <b>GP LocumJom</b> (@malaysiaGP).
2. No spam, links or promotions outside 🛍 Suppliers. No investment or crypto posts. Spam = instant ban.
3. No patient details or IC numbers.
4. No requirements based on race or religion. Language, gender and marital preferences are fine.
5. Rate or salary must include a number. The amount is your choice.
6. Be respectful. Repeated breaks = removal (admins review after 3 strikes).
7. No-shows, unpaid work or false ads: report with /report. Admins review; confirmed breaches may be published as a community notice in 💬 Feedback &amp; Support.

<b>Check before you engage</b>
LocumJom is a notice board. We do not verify listings, profiles or registration numbers (MDC, APC, DSA, SSM, KKM). Job posters: check the applicant's MDC / APC yourself before engaging. Applicants: check the job and the clinic. LocumJom is not liable for wrong or false information posted by members.

<b>Questions, problems or ideas?</b> Use <b>💬 Feedback &amp; Support</b>: your message goes privately to the admins. Please don't DM admins directly.

Free for everyone. Web app: {web_url}`;

/** Copy-paste templates pinned in each posting topic (D-29). <pre> = tap-to-copy in Telegram. Parsed by extract.ts. */
export const TEMPLATES = {
  intake: { title: "✍️ <b>Dental LocumJom · Post a locum opening</b> — tap 📋 Copy template below, paste, fill in, send here.", body:
`LOCUM NEEDED
Role: Dentist / DSA (keep one)
Clinic: 
Area: (town, state)
Date: (e.g. 19/12/2026, 20/12/2026)
Time: (e.g. 9am-6pm)
Rate: RM__/hr or __% (whichever is higher)
Contact person: 
Requirements: (optional)` },
  hiring_post: { title: "💼 <b>Dental LocumJom · Post a job opening</b> — tap 📋 Copy template below, paste, fill in, send here.", body:
`HIRING
Role: Dentist / DSA (keep one)
Type: Full-time / Part-time (keep one)
Clinic: 
Area: (town, state)
Salary: RM____/month
Contact person: 
Requirements: (optional)` },
  locums: { title: "🙋 <b>Dental LocumJom · Tell clinics you're free</b> — tap 📋 Copy template below, paste, fill in, send here.", body:
`AVAILABLE FOR LOCUM
Role: Dentist / DSA (keep one)
Name: Dr / Cik ____
Area: (towns, state)
Date: (e.g. 19/12/2026, 20/12/2026)
Time: (e.g. full day)
Rate: RM__/hr
APC valid until: (dentists)` },
  promos: { title: "🛍 <b>Dental LocumJom · Share a catalogue or promo</b> — tap 📋 Copy template below, paste, fill in, send here (photo + caption OK). An admin approves it before it appears.", body:
`PROMO
Company: 
Offer / product: 
Price or discount: 
Valid until: 
How to order: (link, WhatsApp or contact)` },
  events: { title: "📅 <b>Dental LocumJom · Share a dental event</b> — tap 📋 Copy template below, paste, fill in, send here (poster photo + caption OK). An admin approves it before it appears.", body:
`EVENT
Title: 
Organiser: 
Date: DD/MM/YYYY (e.g. 19/12/2026)
Time: HH:MM - HH:MM (e.g. 09:00 - 17:00)
Venue: (or Online)
Fee: RM___ / Free
CPD points: (if any)
How to register: (link or contact)` },
} as const;

/** Pinned in General (D-31): the group's signpost. Telegram cannot hide closed topics, so General points members to the right one. */
export function directory(link: (key: string) => string, bot: string): string {
  const a = (k: string, label: string) => `<a href="${link(k)}">${label}</a>`;
  return `<b>🧭 Dental LocumJom · Where to go</b>

<b>Looking for work</b>
${a("dentist", "🦷 Find Dentist Locum Jobs")}
${a("dsa", "🧑‍⚕️ Find DSA Locum Jobs")}
${a("hiring", "📋 View Hiring Listings")}: permanent and part-time jobs
${a("locums", "🙋 Available to Work")}: post your availability

<b>Hiring</b>
${a("intake", "✍️ Post Locum Job Listings")}: locum shifts
${a("hiring_post", "💼 Post Hiring Ads")}: permanent and part-time staff

<b>Suppliers & events</b>
${a("promos", "🛍 Suppliers New Catalog & Promos")}: admin approval
${a("events", "📅 Dental Events")}: admin approval

${a("rules", "📌 Rules & How to Post")}
${a("feedback", "💬 Feedback & Support")}: private messages to the admins (please don't DM admins), and how to support this free service
🔔 Job alerts by DM: <a href="https://t.me/${bot}?start=onb">start @${bot}</a>

<b>Sister group</b>
🩺 <a href="https://t.me/${SISTER.group}">${SISTER.name}</a>: GP / medical locums and jobs`;
}

/** D-38: pinned in the view-only topics (🦷 / 🧑‍⚕️ / 📋). Members read + Apply; posting happens in ✍️ / 💼. */
export function viewOnlyNotice(postLink: string, postLabel: string, bot: string): string {
  return `👀 <b>View only.</b> Every listing here is checked and posted by @${bot} in one standard format.

✋ <b>To apply:</b> tap ✋ Apply under a card.
✍️ <b>To post a job:</b> use <a href="${postLink}">${postLabel}</a>. The bot formats it and posts it here.
🔔 <b>Job alerts by DM:</b> <a href="https://t.me/${bot}?start=ob_view">start @${bot}</a>`;
}

export function movedNotice(to: string, label: string): string {
  return `🔒 <b>This topic is closed.</b>\n\nPlease use <a href="${to}">${label}</a>.`;
}

// D-36 CV / resume (optional)
export const CV_PROMPT = `📄 <b>(Optional) Upload your CV/Resume for better locum request approval chance.</b>
Send it here as a file: PDF, Word or image, max 10 MB. It is shared only with posters you apply to, and reused for your next applications.`;
export const CV_SAVED = "📄 CV saved. Posters you apply to can view it. Send a new file any time to replace it, or use /cv to remove it.";
export const CV_BAD = "Please send a PDF, Word (.doc/.docx), JPG or PNG file under 10 MB.";
export const CV_PHOTO = "Please send your CV as a file (📎 → File) so it stays readable, not as a photo.";

// D-37 onboarding campaign (HELD: sent only via cron ?job=announce_onboard&confirm=yes after owner OK)
export const ONBOARD_ANNOUNCE = `📣 <b>Dental LocumJom: the group is now powered by LocumJom</b>

Every job post here now becomes a standard card you can filter and apply to in one tap. Phone numbers are no longer shown publicly.

<b>Do this once (1 minute)</b>
1️⃣ Tap <b>▶️ Start LocumJom</b> below
2️⃣ Choose your role and state
3️⃣ (Optional) Add your phone number, shared only with a clinic or locum you accept
4️⃣ (Optional) Upload your CV/Resume for a better locum request approval chance

<b>Then</b>
🦷 Dentists · 🧑‍⚕️ DSAs: job alerts by DM, apply with ✋ Apply
🏥 Clinics: post in ✍️ or 💼, receive applicants privately
🙋 Free to locum? Post your dates in 🙋 Available to Work

${SISTER_LINE}

━━━━━━━━━━
📣 <b>Dental LocumJom: kumpulan kini dikuasakan oleh LocumJom</b>
Setiap iklan kerja kini dipaparkan sebagai kad standard yang mudah ditapis dan dimohon dengan satu tekan. Nombor telefon tidak lagi dipaparkan secara umum.
<b>Buat sekali (1 minit):</b> tekan <b>▶️ Start LocumJom</b>, pilih peranan dan negeri, (pilihan) kongsi nombor telefon, hanya untuk klinik/locum yang anda terima, dan (pilihan) muat naik CV anda.`;

// 29 Dec: "what's new" post (caption of the 10 s guide video; Telegram captions max 1024 chars)
export const UPDATE_ANNOUNCE = `📣 <b>What's new on LocumJom</b>

✏️ <b>Job posters:</b> typo in your post? Tap <b>Edit</b> in /my or My jobs. The card here is updated in place, and anyone who applied is told.
✅ Mark filled · 🗑 Delete · ♻️ Reopen: one tap each.
🏁 Mark a job <b>Completed</b> or <b>No-show</b> in the bot.

📞 <b>Dentists &amp; DSAs:</b> add your phone number once so applying for jobs is as easy as one click. A clinic sees it only after accepting you.

<b>Baru:</b>
<b>Job Provider</b> kini boleh Edit iklan, Tandakan Terisi, Padam atau Buka Semula.
<b>Dentists &amp; DSA (Pemohon locum):</b> Tambah nombor telefon anda supaya memohon kerja akan jadi semudah satu klik.`;

// Owner 8 Dec: 💬 Feedback & Support (closed topic; messages go privately to admins through the bot)
export const FEEDBACK_PIN = `💬 <b>Feedback &amp; Support</b>

Found an error, have a suggestion, or need help? Tap the button below and write to us. Your message goes <b>privately</b> to the admins through @{bot}: only you and the admins can see it, and we reply there.

Please don't DM admins directly. Using this button means every message is tracked and answered.

🚩 <b>Report a member</b>
Applied for or posted a job and something went wrong? Job posters can report applicants (no-show, false APC or experience, abuse). Applicants can report job posters (false advertising, unpaid or late payment, abuse). Tap <b>🚩 Report a member</b>, or use <b>My jobs</b> on the web app. Admins review every report privately, and the other person gets a chance to reply. Confirmed breaches may lead to a ban or restriction and a community notice in this topic.

<i>Mesej anda dihantar secara peribadi kepada admin melalui bot. Hanya anda dan admin boleh melihatnya. Untuk melaporkan ahli (tidak hadir, iklan palsu, tidak bayar), tekan 🚩 Report a member.</i>`;

export const FEEDBACK_ASK = `💬 <b>Write your feedback</b>
Type your message: an error, a suggestion or a question. A screenshot is welcome (send it as a photo with a caption).

It goes privately to the LocumJom admins only, together with your Telegram name, so we can reply to you here. No patient details, please.`;

/** Caption for the pinned DuitNow QR photo (Telegram caption limit: 1024 chars). */
export const SUPPORT_CAPTION = `☕ <b>Keep Dental LocumJom free for Malaysian dentistry</b>

This channel, the bot and the web app are run by one person. Hosting and upkeep cost up to <b>RM500 a month</b>. If LocumJom helped you find a locum or fill a slot, you can chip in any amount by DuitNow: scan the QR and pay to <b>SIMPLE COMPLEX VENTURE</b>.

Every ringgit keeps this free for the whole dental community. Thank you! 🙏

<i>Sokong LocumJom: imbas QR DuitNow, sebarang jumlah. Terima kasih!</i>
<i>Voluntary contribution to the operator, not a tax-deductible donation.</i>`;

/** Owner 8 Dec: short, direct reminder (pinned WITH notification = reaches every member; Telegram has no @all). */
export const ONBOARD_SHORT = `📢 <b>Dental LocumJom: 1-minute setup for all members</b>

Tap <b>▶️ Start LocumJom</b> below → Agree → pick your role → pick your state. Done.

🦷 Dentists &amp; DSAs: matching locum jobs by DM, apply in one tap
🏥 Clinics: applicants sent to you privately, no phone number shown
${SISTER_LINE}

━━━━━━━━━━
📢 <b>Dental LocumJom: daftar 1 minit untuk semua ahli</b>
Tekan <b>▶️ Start LocumJom</b> → Setuju → pilih peranan → pilih negeri. Siap.`;

/** Owner 12 Dec (mirrors GP 61ff359): invite to JOIN the group. Bot DMs it to admins (cron ?job=invite) → admins forward to other chats;
 *  URL buttons survive forwarding. inviteWa = same text with plain links for WhatsApp (no buttons there). */
export const INVITE = `🦷 <b>Join Dental LocumJom: free locum and jobs group for Malaysian dentistry</b>

For dentists (GDP / specialists), dental surgery assistants (DSA) and clinic owners.
• Locum shifts and permanent jobs, posted daily
• Every post in one clear format: area, date, time, rate
• Apply in one tap; your phone stays private until the clinic accepts
• Job alerts by DM for your role and state
• Clinics: post a job in one message, free

Tap <b>👉 Join Dental LocumJom</b> below.

━━━━━━━━━━
🦷 <b>Sertai Dental LocumJom: kumpulan locum dan kerja percuma untuk pergigian Malaysia</b>

Untuk doktor gigi (GDP / pakar), pembantu pembedahan pergigian (DSA) dan pemilik klinik.
• Syif locum dan kerja tetap, setiap hari
• Setiap iklan dalam format jelas: kawasan, tarikh, masa, kadar
• Mohon dengan satu tekan; nombor telefon kekal peribadi sehingga klinik menerima
• Amaran kerja melalui DM ikut peranan dan negeri
• Klinik: iklan kerja dalam satu mesej, percuma

Tekan <b>👉 Join Dental LocumJom</b> di bawah.

${SISTER_LINE}`;

export const inviteWa = (group: string, bot: string) => `🦷 *Join Dental LocumJom* – free locum & jobs group for Malaysian dentistry
For dentists (GDP / specialists), dental surgery assistants (DSA) and clinic owners.
• Locum shifts & permanent jobs, posted daily
• Clear format: area, date, time, rate
• Apply in one tap; phone stays private until the clinic accepts
• Job alerts by DM for your role and state
👉 Join: https://t.me/${group}
🔔 Job alerts: https://t.me/${bot}?start=ob_invite

🦷 *Sertai Dental LocumJom* – kumpulan locum & kerja percuma untuk pergigian Malaysia
• Syif locum & kerja tetap setiap hari
• Mohon satu tekan; telefon kekal peribadi
• Amaran kerja melalui DM
👉 Sertai: https://t.me/${group}

🩺 GP / medical jobs? GP LocumJom: https://t.me/${SISTER.group}`;
