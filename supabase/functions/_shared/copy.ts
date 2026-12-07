// Member-facing copy: professional simple English (D-1). Privacy notice: EN + BM (PDPA 2010 s.7(3)).
export const NOTICE_VERSION = "2026-12-v2";

export const R_REPLY: Record<string, string> = {
  R1: "This group is for dental jobs only (dentists and dental surgery assistants).",
  R2: "Advertising, promotions and links are not allowed here. For supplier or event promotion, contact the admin.",
  R3: "Your post is missing some details. Please add the role, date, location and rate.",
  R4: "Please do not share patient details or identity card numbers. Your post was removed to protect privacy.",
  R5: "Job requirements cannot be based on race, religion, gender or marital status. Language requirements are fine.",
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
  clinic: "What is the clinic name?",
};

export const RATE_HINT = "Common locum rates in the group: dentist RM35/hr or 35% (whichever higher), DSA RM12/hr or RM100/day. The amount is your choice.";

export const WELCOME = `Welcome to <b>JomLocum</b> – the dental locum and jobs service of Malaysia Dental Locum (@malaysiadental).

Free for dentists, DSAs and clinics.
• Find locum jobs near you
• Get alerts for jobs that match you
• Post a job in one message`;

export const PRIVACY_SHORT = `<b>Privacy notice / Notis privasi</b>
We collect your Telegram ID, the profile details you give us and your posts to run this job service. Your phone number is shared only with a clinic or locum you accept. You can export or delete your data any time with /privacy.
Kami mengumpul ID Telegram, butiran profil yang anda berikan dan siaran anda untuk menjalankan perkhidmatan pekerjaan ini. Nombor telefon anda hanya dikongsi dengan klinik atau locum yang anda terima. Anda boleh eksport atau padam data anda pada bila-bila masa melalui /privacy.
Full notice / Notis penuh: {privacy_url}`;

export const CONSENT_Q: Record<string, string> = {
  platform_use: "1/3 · Do you agree to the privacy notice so we can run your account? (required)",
  marketing: "2/3 · May we send you occasional news about dental events and offers? (optional)",
  third_party_sharing: "3/3 · May we share your name, role and area with verified dental suppliers and event organisers? Your phone number is never shared. (optional)",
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

export const PINNED_RULES = `<b>📌 How this group works</b>

<b>Looking for a locum or staff?</b>
Locum jobs (or "I'm available"): post in <b>✍️ Post Locum Job Listings</b>. Permanent / part-time staff: post in <b>💼 Post Hiring Ads (Dental)</b>. Any format. Include: role, date and time, area, rate (a number), clinic name, contact name.
Our bot turns it into a standard card in the right topic within seconds. If something is missing, the bot asks you.

<b>Need a locum fast?</b>
Browse 🙋 View Locum Listings: dentists and DSAs who are available, with APC status.

<b>Looking for jobs?</b>
Browse 🦷 Find Dentist Locum Jobs, 🧑‍⚕️ Find DSA Locum Jobs and 📋 View Hiring Listings, or open the bot → 🔎 Find Jobs. Turn on 🔔 Job Alerts to get matching jobs by DM.
Tap ✋ Apply on any card. The clinic gets your profile and shares contact details when they accept.

<b>Rules</b>
1. Dental jobs only. No GP, pharmacy or aesthetics posts.
2. No ads, links, promotions or investment posts. Suppliers and event organisers: use /event or contact the admin.
3. No patient details or IC numbers.
4. No requirements based on race, religion, gender or marital status. Language requirements are fine.
5. Rate must include a number. The amount is your choice.
6. Be respectful. Repeated breaks = removal.

Free for everyone. Web app: {web_url}`;
