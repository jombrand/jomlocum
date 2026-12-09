// Owner 8 Dec: every tick, anything waiting on an admin or a member stuck mid-flow for > 15 min → admins get ONE DM per item
// (deduped in admin_watch) with the same Approve/Reject buttons as /queue and /joins. Max 15 items per run; the rest come next tick.
import { type Ctx } from "../_shared/service.ts";
import { kb } from "../_shared/tg.ts";
import { deliverFeedback } from "../bot/feedback.ts";

const esc = (s: unknown) => String(s ?? "").replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]!));
const ago = (t: string | Date) => { const m = Math.round((Date.now() - new Date(t).getTime()) / 60000); return m < 120 ? `${m} min` : `${Math.round(m / 60)} h`; };
const STEP: Record<string, string> = { pending: "opened the bot but didn't finish setup", post_role: "posted a job, hasn't confirmed clinic/supplier", clinic: "giving clinic details (name/phone/email)", need_phone: "applying, stopped at phone", apc: "applying, stopped at APC active? (Yes/No)", dsa_exp: "applying, stopped at DSA experience",
  post: "writing a post in the bot", cv: "optional CV upload after applying", details: "filling in profile details" };

type Item = { kind: string; item: string; text: string; buttons?: { text: string; data?: string; url?: string }[] };

export async function adminWatch(ctx: Ctx): Promise<{ notified: number }> {
  if (!ctx.env.TG_ADMIN_IDS.length) return { notified: 0 };
  // feedback that reached no admin yet (e.g. no admin had pressed Start): retry every tick
  for (const f of await ctx.sql`select id from feedback where delivered_at is null and created_at > now() - interval '30 days' order by created_at limit 10`)
    if (!(await deliverFeedback(ctx, f.id))) break;
  const items: Item[] = [];
  for (const f of await ctx.sql`select id, ref, created_at from feedback where status = 'open' and delivered_at is not null and created_at < now() - interval '24 hours'`)
    items.push({ kind: "feedback", item: f.id, text: `💬 <b>Feedback ${f.ref} still unanswered</b> · ${ago(f.created_at)}`,
      buttons: [{ text: "↩️ Reply", data: `adm:fbr:${f.id}` }, { text: "✅ Close", data: `adm:fbc:${f.id}` }] });
  for (const j of await ctx.sql`select id, tg_user_id, score, reasons, created_at from join_requests where status = 'challenged' and created_at < now() - interval '15 minutes'`)
    items.push({ kind: "join", item: String(j.id), text: `🚪 <b>Join request held</b> · ${ago(j.created_at)}\n<a href="tg://user?id=${j.tg_user_id}">Open profile</a> · score ${j.score} (${esc(j.reasons.join(", "))})`,
      buttons: [{ text: "✅ Approve", data: `adm:jok:${j.id}` }, { text: "⛔ Decline", data: `adm:jno:${j.id}` }] });
  for (const l of await ctx.sql`select ref, updated_at from listings where status = 'pending_review' and updated_at < now() - interval '15 minutes'`)
    items.push({ kind: "listing", item: l.ref, text: `📝 <b>Post waiting for review</b> · ${l.ref} · ${ago(l.updated_at)}\nSend /queue to see the full card.`,
      buttons: [{ text: "✅ Approve", data: `adm:ok:${l.ref}` }, { text: "⛔ Reject", data: `adm:rej:${l.ref}` }] });
  for (const d of await ctx.sql`select l.ref, l.missing_fields, l.created_at, p.tg_user_id, p.display_name, p.tg_started_bot from listings l join profiles p on p.id = l.poster_id
      where l.status = 'draft' and l.created_at < now() - interval '15 minutes' and l.created_at > now() - interval '48 hours'`)
    items.push({ kind: "draft", item: d.ref, text: `📝 <b>Post not finished</b> · ${d.ref} · ${ago(d.created_at)}\nMissing: ${esc((d.missing_fields ?? []).join(", ") || "?")}\nPoster: <a href="tg://user?id=${d.tg_user_id}">${esc(d.display_name ?? "member")}</a>${d.tg_started_bot ? "" : " (never opened the bot, so it can't DM them)"}\nTap the name to help them finish. Auto-cancelled after 48 h.` });
  for (const p of await ctx.sql`select id, ref, coalesce(topic, 'promos') topic, left(text, 300) body, created_at from promos where status = 'pending' and created_at < now() - interval '15 minutes'`)
    items.push({ kind: "promo", item: p.id, text: `${p.topic === "events" ? "📅 <b>Event" : "🛍 <b>Promo"} waiting for approval</b> · ${p.ref} · ${ago(p.created_at)}\n\n${esc(p.body)}`,
      buttons: [{ text: "✅ Approve", data: `adm:pok:${p.id}` }, { text: "⛔ Reject", data: `adm:prej:${p.id}` }] });
  for (const e of await ctx.sql`select id, ref, title, created_at from events where status = 'pending_review' and created_at < now() - interval '15 minutes'`)
    items.push({ kind: "event", item: e.id, text: `📅 <b>Event waiting for approval</b> · ${e.ref} · ${esc(e.title)} · ${ago(e.created_at)}`,
      buttons: [{ text: "✅ Approve", data: `adm:eok:${e.id}` }, { text: "⛔ Reject", data: `adm:erej:${e.id}` }] });
  for (const v of await ctx.sql`select v.id, v.kind, v.number, v.created_at, coalesce(p.display_name, o.name) who from verifications v
      left join profiles p on p.id = v.profile_id left join orgs o on o.id = v.org_id where v.status = 'pending' and v.created_at < now() - interval '15 minutes'`)
    items.push({ kind: "verification", item: v.id, text: `🪪 <b>Verification waiting</b> · ${esc(v.who ?? "?")} · ${esc(String(v.kind).toUpperCase())} ${esc(v.number)} · ${ago(v.created_at)}\nCheck against the official register first.`,
      buttons: [{ text: "✅ Verified", data: `adm:vok:${v.id}` }, { text: "⛔ Reject", data: `adm:vrej:${v.id}` }] });
  for (const s of await ctx.sql`
      select s.tg_user_id, s.step, s.data, s.updated_at, p.display_name from bot_state s join profiles p on p.tg_user_id = s.tg_user_id
       where s.updated_at < now() - interval '15 minutes' and s.updated_at > now() - interval '7 days' and p.banned_at is null and p.erased_at is null
         and coalesce((select granted from consent_current c where c.profile_id = p.id and c.purpose = 'platform_use'), true)`) {
    const what = STEP[s.step] ?? s.step;
    const ref = s.data?.ref ?? /_(\w+)$/.exec(s.data?.payload ?? "")?.[1];
    items.push({ kind: "stuck", item: `${s.tg_user_id}:${s.step}:${new Date(s.updated_at).getTime()}`,
      text: `⏳ <b>Member stuck</b> · ${ago(s.updated_at)}\n<a href="tg://user?id=${s.tg_user_id}">${esc(s.display_name ?? "member")}</a> — ${esc(what)}${ref ? ` (${esc(ref)})` : ""}\nTap the name to message them if they need help.` });
  }
  try {
    for (const c of await ctx.sql`select d.runid, j.jobname, left(d.return_message, 200) msg, d.start_time from cron.job_run_details d join cron.job j using (jobid)
        where d.status = 'failed' and d.start_time > now() - interval '1 day'`)
      items.push({ kind: "cron", item: String(c.runid), text: `⚠️ <b>Scheduled job failed</b> · ${esc(c.jobname)} · ${ago(c.start_time)} ago\n<code>${esc(c.msg)}</code>` });
  } catch { /* cron schema not visible (local tests) */ }

  if (!items.length) return { notified: 0 };
  const seen = new Set((await ctx.sql`select kind || '|' || item k from admin_watch`).map((r) => r.k));   // small: pruned at 30 days
  const fresh = items.filter((i) => !seen.has(`${i.kind}|${i.item}`)).slice(0, 15);
  let delivered = 0;
  for (const i of fresh) {
    let ok = false;
    for (const a of ctx.env.TG_ADMIN_IDS) ok = (await ctx.tg.send(a, i.text, i.buttons ? { reply_markup: kb([i.buttons]) } : {})).ok || ok;
    if (!ok) break;   // no admin reachable (never pressed Start on the bot) → keep everything for the next tick
    delivered++;
    await ctx.sql`insert into admin_watch (kind, item) values (${i.kind}, ${i.item}) on conflict do nothing`;
  }
  await ctx.sql`delete from admin_watch where notified_at < now() - interval '30 days'`;
  return { notified: delivered };
}
