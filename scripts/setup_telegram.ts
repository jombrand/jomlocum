// One-shot, idempotent Telegram setup for @malaysiadental. Run after the bot is an admin of the group.
//   deno run -A scripts/setup_telegram.ts            → dry run (prints plan)
//   deno run -A scripts/setup_telegram.ts --apply    → creates topics, closes bot-only topics, pins rules,
//                                                      sets commands/menu button/webhook, stores topic ids in DB
// Env: TG_BOT_TOKEN TG_GROUP_ID DB_URL WEBHOOK_URL TG_WEBHOOK_SECRET WEB_URL [TOPIC_<KEY>=<existing thread id>]
// Manual (Telegram app only, no Bot API): group Public, "Approve new members" ON, Topics ON — see docs/RUNBOOK.md §1.
import postgres from "npm:postgres@3.4.5";
import { Tg } from "../supabase/functions/_shared/tg.ts";
import { PINNED_RULES } from "../supabase/functions/_shared/copy.ts";

const apply = Deno.args.includes("--apply");
const env = (k: string, d?: string) => {
  const v = Deno.env.get(k) ?? d;
  if (v === undefined) throw new Error(`missing env ${k}`);
  return v;
};
const tg = new Tg(env("TG_BOT_TOKEN"));
const chat = Number(env("TG_GROUP_ID"));
const sql = postgres(env("DB_URL"), { prepare: false });

// Owner brief: Find Dentist Locum Jobs · Find DSA Locum Jobs · Post Hiring Ads (Dental) · Upcoming Dental Events · Post Locum Job Listings (+ rules). Member-open: intake + hiring_post. View topics: dentist, dsa, locums, hiring.
const TOPICS = [
  { key: "rules", name: "📌 Rules & How to Post", color: 16766590, closed: true },
  { key: "intake", name: "✍️ Post Locum Job Listings", color: 9367192, closed: false },
  { key: "dentist", name: "🦷 Find Dentist Locum Jobs", color: 7322096, closed: true },
  { key: "dsa", name: "🧑‍⚕️ Find DSA Locum Jobs", color: 13338331, closed: true },
  { key: "locums", name: "🙋 View Locum Listings", color: 7322096, closed: true },
  { key: "hiring_post", name: "💼 Post Hiring Ads (Dental)", color: 16749490, closed: false },
  { key: "hiring", name: "📋 View Hiring Listings", color: 16749490, closed: true },
  { key: "events", name: "📅 Dental Events", color: 16478047, closed: true },
];

const log = (...a: unknown[]) => console.log(apply ? "✔" : "·", ...a);

const me = await tg.call<{ id: number; username: string }>("getMe");
if (!me.ok) throw new Error("bad TG_BOT_TOKEN");
const member = await tg.call<any>("getChatMember", { chat_id: chat, user_id: me.result!.id });
const r = member.result ?? {};
const need = ["can_delete_messages", "can_restrict_members", "can_invite_users", "can_pin_messages", "can_manage_topics"];
const missing = need.filter((k) => !r[k]);
if (r.status !== "administrator" || missing.length) {
  console.error(`Bot @${me.result!.username} must be an admin with: ${need.join(", ")}. Missing: ${missing.join(", ") || "admin status"}`);
  Deno.exit(1);
}
const chatInfo = await tg.call<any>("getChat", { chat_id: chat });
if (!chatInfo.result?.is_forum) { console.error("Turn on Topics for the group first (RUNBOOK §1)."); Deno.exit(1); }
if (!chatInfo.result?.join_by_request) console.warn("⚠ 'Approve new members' is OFF. Turn it on so the bot can screen joiners (RUNBOOK §1).");

const existing = new Map((await sql`select key, thread_id from tg_topics`).map((t) => [t.key, Number(t.thread_id)]));
for (const t of TOPICS) {
  let id = existing.get(t.key) ?? (Deno.env.get(`TOPIC_${t.key.toUpperCase()}`) ? Number(Deno.env.get(`TOPIC_${t.key.toUpperCase()}`)) : undefined);
  if (!id) {
    log(`create topic ${t.name}`);
    if (apply) {
      const res = await tg.call<{ message_thread_id: number }>("createForumTopic", { chat_id: chat, name: t.name, icon_color: t.color });
      if (!res.ok) throw new Error(`createForumTopic ${t.name}: ${res.description}`);
      id = res.result!.message_thread_id;
    }
  } else {
    log(`topic ${t.name} exists (${id}) → set name`);
    if (apply) await tg.call("editForumTopic", { chat_id: chat, message_thread_id: id, name: t.name });
  }
  if (apply && id) {
    await sql`insert into tg_topics values (${t.key}, ${chat}, ${id}, ${t.name})
              on conflict (key) do update set thread_id = excluded.thread_id, name = excluded.name, chat_id = excluded.chat_id`;
    if (t.closed) await tg.call("closeForumTopic", { chat_id: chat, message_thread_id: id });
    else await tg.call("reopenForumTopic", { chat_id: chat, message_thread_id: id });
  }
}
log("close + hide General topic (members post only in ✍️ Post Locum Job Listings)");
if (apply) { await tg.call("closeGeneralForumTopic", { chat_id: chat }); await tg.call("hideGeneralForumTopic", { chat_id: chat }); }

log("member permissions: text only; no media/links/polls/invites (cuts spam)");
if (apply) {
  await tg.call("setChatPermissions", { chat_id: chat, use_independent_chat_permissions: true, permissions: {
    can_send_messages: true, can_send_audios: false, can_send_documents: false, can_send_photos: true, can_send_videos: false,
    can_send_video_notes: false, can_send_voice_notes: false, can_send_polls: false, can_send_other_messages: false,
    can_add_web_page_previews: false, can_change_info: false, can_invite_users: false, can_pin_messages: false, can_manage_topics: false,
  } });
}

log("pin rules in 📌 Rules topic");
if (apply) {
  const [rules] = await sql`select thread_id from tg_topics where key = 'rules'`;
  const res = await tg.send(chat, PINNED_RULES.replace("{web_url}", env("WEB_URL")), { message_thread_id: Number(rules.thread_id) });
  if (res.ok) await tg.call("pinChatMessage", { chat_id: chat, message_id: res.result!.message_id, disable_notification: true });
  const [intake] = await sql`select thread_id from tg_topics where key = 'intake'`;
  const how = await tg.send(chat, "✍️ <b>Post your job here in any format.</b>\nInclude role, date and time, area, rate (a number), clinic and contact name. The bot turns it into a standard card in the right topic. Phone numbers are removed — applicants reach you through the bot.", { message_thread_id: Number(intake.thread_id) });
  if (how.ok) await tg.call("pinChatMessage", { chat_id: chat, message_id: how.result!.message_id, disable_notification: true });
  const [hiring] = await sql`select thread_id from tg_topics where key = 'hiring_post'`;
  const hh = await tg.send(chat, "💼 <b>Post your permanent / part-time dental hiring ad here in any format.</b>\nInclude role (dentist or DSA), area, salary (a number), clinic and contact name. The bot turns it into a standard card in 📋 View Hiring Listings. Phone numbers are removed — applicants reach you through the bot.", { message_thread_id: Number(hiring.thread_id) });
  if (hh.ok) await tg.call("pinChatMessage", { chat_id: chat, message_id: hh.result!.message_id, disable_notification: true });
}

const commands = [
  { command: "jobs", description: "🔎 Find jobs" }, { command: "alerts", description: "🔔 Job alerts" },
  { command: "post", description: "✍️ Post a job" }, { command: "my", description: "📋 My listings" },
  { command: "profile", description: "👤 Profile & verification" }, { command: "event", description: "📅 Submit a dental event" },
  { command: "privacy", description: "🔐 Privacy, export, delete" }, { command: "help", description: "Menu" },
];
log("bot commands + menu button (opens JomLocum Mini App)");
if (apply) {
  await tg.call("setMyCommands", { commands, scope: { type: "all_private_chats" } });
  await tg.call("setMyCommands", { commands: [], scope: { type: "all_group_chats" } });
  await tg.call("setChatMenuButton", { menu_button: { type: "web_app", text: "JomLocum", web_app: { url: env("WEB_URL") } } });
  await tg.call("setMyDescription", { description: "Free dental locum & jobs service for Malaysia. Find jobs near you, get alerts, post a job in one message." });
  await tg.call("setMyShortDescription", { short_description: "Dental locums & jobs in Malaysia · @malaysiadental" });
}

log(`webhook → ${env("WEBHOOK_URL")}`);
if (apply) {
  const w = await tg.call("setWebhook", {
    url: env("WEBHOOK_URL"), secret_token: env("TG_WEBHOOK_SECRET"), max_connections: 20, drop_pending_updates: false,
    allowed_updates: ["message", "edited_message", "callback_query", "chat_join_request", "my_chat_member"],
  });
  if (!w.ok) throw new Error(`setWebhook: ${w.description}`);
}
console.log(apply ? "Done." : "Dry run only. Re-run with --apply.");
await sql.end();
