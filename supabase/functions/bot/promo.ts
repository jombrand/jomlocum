// 🛍 Suppliers New Catalog & Promos (D-29) and 📅 Dental Events (D-33): any member may submit; nothing appears until an admin approves.
// Approved promos are reposted by the bot (links/contacts kept — the admin vetted them). Patient data / abuse → reject + strike.
import { prefilter, sha256 } from "../_shared/moderate.ts";
import { esc } from "../_shared/card.ts";
import { kb } from "../_shared/tg.ts";
import { type Ctx, upsertTgProfile, scheduleDelete, audit } from "../_shared/service.ts";
import { R_REPLY } from "../_shared/copy.ts";
import { strike } from "./intake.ts";
import { extractDates, extractTime } from "../_shared/extract.ts";

// deno-lint-ignore no-explicit-any
type Any = any;
type Topic = "promos" | "events";
const LABEL: Record<Topic, { what: string; icon: string; head: string; tag: string; topic: string }> = {
  promos: { what: "promo", icon: "🛍", head: "SUPPLIER PROMO", tag: "#promo", topic: "🛍 Suppliers New Catalog & Promos" },
  events: { what: "event", icon: "📅", head: "DENTAL EVENT", tag: "#event", topic: "📅 Dental Events" },
};

export async function onPromoMessage(ctx: Ctx, msg: Any, topic: Topic = "promos") {
  const L = LABEL[topic];
  const text: string = msg.text ?? msg.caption ?? "";
  const photo: string | null = msg.photo?.length ? msg.photo[msg.photo.length - 1].file_id : null;
  const pre = prefilter(text);
  const p = await upsertTgProfile(ctx, msg.from);
  const roles = (await ctx.sql`select role from profile_roles where profile_id = ${p.id}`).map((r) => r.role as string);
  const flags = [...pre.hits];
  const all = new Set([p.role, ...roles].filter(Boolean));
  if (topic === "promos" && all.size && [...all].every((r) => r === "dentist" || r === "dsa")) flags.push("poster_is_dentist_or_dsa");
  const hard = pre.hardReject === "R4" || pre.hardReject === "R9" ? pre.hardReject : undefined;
  await ctx.sql`insert into moderation_log (subject_type, tg_user_id, input_sha256, redacted_text, prefilter_hits, model, decision, rejection_code, flags, dry_run)
    values ('message', ${msg.from.id}, ${await sha256(text)}, ${pre.redacted.slice(0, 4000)}, ${pre.hits}, 'rules', ${hard ? "reject" : "review"},
            ${hard ?? null}, ${[L.what, ...flags]}, ${ctx.env.INTAKE_DRY_RUN})`;
  if (ctx.env.INTAKE_DRY_RUN) return;                                   // dry run: log only

  await ctx.tg.del(ctx.env.TG_GROUP_ID, msg.message_id);
  if (hard) {
    await strike(ctx, p, hard);
    if (p.tg_started_bot) await ctx.tg.send(Number(p.tg_user_id), `Your ${L.what} was not posted.\n${R_REPLY[hard]}`);
    return;
  }
  if (!text.trim() && !photo) return;
  // Commands (/event) and one-liners are not submissions: guide the member, don't queue junk for the admin.
  if (text.trim().startsWith("/") || (!photo && text.trim().length < 25)) {
    const hint = topic === "events"
      ? `📅 To submit an event, post the full details here in ONE message: title, date, time, venue (or online), fee and how to register. Or DM me /event.`
      : `🛍 To submit a promo, post the full details here in ONE message (product/offer, validity, how to order), with a photo if you like.`;
    if (p.tg_started_bot) await ctx.tg.send(Number(p.tg_user_id), hint);
    else { const r = await ctx.tg.send(ctx.env.TG_GROUP_ID, hint, { message_thread_id: msg.message_thread_id }); if (r.ok && r.result) await scheduleDelete(ctx, ctx.env.TG_GROUP_ID, r.result.message_id, 120); }
    return;
  }
  const [pr] = await ctx.sql`insert into promos (poster_id, text, photo_file_id, flags, topic) values (${p.id}, ${text.slice(0, 4096)}, ${photo}, ${flags}, ${topic}) returning id, ref`;
  const who = esc(p.display_name ?? msg.from.first_name ?? "member");
  for (const a of ctx.env.TG_ADMIN_IDS) {
    const head = `${L.icon} <b>${L.what[0].toUpperCase() + L.what.slice(1)} for approval</b> · ${pr.ref}\nFrom: ${who}${msg.from.username ? ` (@${esc(msg.from.username)})` : ""}${flags.length ? `\nFlags: ${esc(flags.join(", "))}` : ""}\n\n`;
    const markup = kb([[{ text: "✅ Approve", data: `adm:pok:${pr.id}` }, { text: "⛔ Reject", data: `adm:prej:${pr.id}` }]]);
    if (photo) await ctx.tg.call("sendPhoto", { chat_id: a, photo, caption: (head + esc(text)).slice(0, 1024), parse_mode: "HTML", reply_markup: markup });
    else await ctx.tg.send(a, head + esc(text), { reply_markup: markup });
  }
  const note = `${L.icon} Thanks! Your ${L.what} <b>${pr.ref}</b> is with our admin for approval. It will appear here once approved.`;
  if (p.tg_started_bot) await ctx.tg.send(Number(p.tg_user_id), note);
  else {
    const r = await ctx.tg.send(ctx.env.TG_GROUP_ID, note, { message_thread_id: msg.message_thread_id });
    if (r.ok && r.result) await scheduleDelete(ctx, ctx.env.TG_GROUP_ID, r.result.message_id, 120);
  }
}

export async function decidePromo(ctx: Ctx, adminTgId: number, id: string, approve: boolean): Promise<string> {
  const [pr] = await ctx.sql`update promos set status = ${approve ? "approved" : "rejected"}, decided_at = now(), decided_by = ${adminTgId}
     where id = ${id} and status = 'pending' returning *`;
  if (!pr) return "Already decided.";
  const L = LABEL[(pr.topic ?? "promos") as Topic];
  const [p] = await ctx.sql`select display_name, tg_user_id, tg_started_bot from profiles where id = ${pr.poster_id}`;
  const [org] = await ctx.sql`select o.name from orgs o join org_members m on m.org_id = o.id where m.profile_id = ${pr.poster_id} limit 1`;
  await audit(ctx, `admin:${adminTgId}`, approve ? "approve" : "reject", "promo", pr.ref);
  if (!approve) {
    if (p?.tg_started_bot) await ctx.tg.send(Number(p.tg_user_id), `Your ${L.what} ${pr.ref} was not approved. Please contact the admin for details.`);
    return `⛔ ${pr.ref} rejected`;
  }
  const [t] = await ctx.sql`select thread_id from tg_topics where key = ${pr.topic ?? "promos"}`;
  const body = `${L.icon} <b>${L.head}</b> · <code>${pr.ref}</code>\n🏢 ${esc(org?.name ?? p?.display_name ?? "Organiser")}\n\n${esc(pr.text ?? "")}\n\n${L.tag} #${pr.ref.toLowerCase()}`;
  const thread = t ? Number(t.thread_id) : undefined;
  let res: Any;
  if (pr.photo_file_id && body.length <= 1024) {
    res = await ctx.tg.call("sendPhoto", { chat_id: ctx.env.TG_GROUP_ID, message_thread_id: thread, photo: pr.photo_file_id, caption: body, parse_mode: "HTML" });
  } else {
    if (pr.photo_file_id) await ctx.tg.call("sendPhoto", { chat_id: ctx.env.TG_GROUP_ID, message_thread_id: thread, photo: pr.photo_file_id });
    res = await ctx.tg.send(ctx.env.TG_GROUP_ID, body, { message_thread_id: thread });
  }
  if (res?.ok) await ctx.sql`update promos set tg_message_id = ${res.result.message_id} where id = ${pr.id}`;
  if (p?.tg_started_bot) await ctx.tg.send(Number(p.tg_user_id), `✅ Your ${L.what} ${pr.ref} is live in ${L.topic}.`);
  if (pr.topic === "events") {
    const web = await eventToWeb(ctx, pr, org?.name ?? p?.display_name ?? "Organiser", res?.ok ? res.result.message_id : null, thread ?? null);
    return `✅ ${pr.ref} approved and posted\n${web}`;
  }
  return `✅ ${pr.ref} approved and posted`;
}

// Approved 📅 group post → events row so it also shows on the web app Events page + pinned calendar.
// The topic post already exists (tg_message_id set, card_synced_at set) so syncEvent never reposts it.
export async function eventToWeb(ctx: Ctx, pr: Any, organiser: string, msgId: number | null, thread: number | null): Promise<string> {
  if (!pr.poster_id) return "⚠️ Not on the web app: poster account no longer exists.";
  const text: string = pr.text ?? "";
  const today = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);   // MYT
  const day = extractDates(text, new Date()).filter((d) => d >= today).sort()[0];
  if (!day) return "⚠️ Not on the web app: no upcoming date found in the post. Ask the organiser to submit it with /event.";
  const tm = extractTime(text);
  const startsAt = new Date(`${day}T${tm.start ?? "09:00"}:00+08:00`);
  const endsAt = tm.end && tm.end > (tm.start ?? "") ? new Date(`${day}T${tm.end}:00+08:00`) : null;
  const title = (text.split("\n").map((l) => l.replace(/<[^>]+>/g, "").replace(/^[^\p{L}\p{N}]+/u, "").trim()).find((l) => l.length >= 4) ?? "Dental event").slice(0, 140);
  const online = /\b(online|webinar|zoom|google meet|ms teams|virtual)\b/i.test(text);
  const [e] = await ctx.sql`insert into events (title, organiser_name, submitted_by, starts_at, ends_at, is_online, description, status, tg_message_id, tg_thread_id, card_synced_at)
      values (${title}, ${organiser.slice(0, 140)}, ${pr.poster_id}, ${startsAt}, ${endsAt}, ${online}, ${text.slice(0, 800)}, 'approved', ${msgId}, ${thread}, now()) returning ref`;
  return `🌐 Also on the web app as ${e.ref} · ${day}${tm.start ? " " + tm.start : ""}. Wrong? /event lets the organiser resubmit.`;
}
