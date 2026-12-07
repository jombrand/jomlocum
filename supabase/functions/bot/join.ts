// Join-request gate: group uses "Approve new members". Spam/bots declined; humans pass a role pick + tap-the-tooth captcha.
import { captcha, JOIN_ROLES, screenJoin } from "../_shared/screen.ts";
import { kb } from "../_shared/tg.ts";
import { type Ctx, upsertTgProfile } from "../_shared/service.ts";

// deno-lint-ignore no-explicit-any
type Any = any;

export async function onJoinRequest(ctx: Ctx, req: Any) {
  const u = req.from;
  const [banned] = await ctx.sql`select 1 from banned_tg_users where tg_user_id = ${u.id}`;
  const s = screenJoin({ user: u, bio: req.bio, banned: !!banned });
  if (ctx.env.INTAKE_DRY_RUN) {   // dry run: log the verdict only; never approve/decline/DM real joiners
    await ctx.sql`insert into join_requests (chat_id, tg_user_id, user_chat_id, status, score, reasons)
        values (${req.chat.id}, ${u.id}, ${req.user_chat_id ?? null}, 'pending'::join_status, ${s.score}, ${[...s.reasons, "dry_run:" + s.verdict]})`;
    return;
  }
  const [jr] = await ctx.sql`insert into join_requests (chat_id, tg_user_id, user_chat_id, status, score, reasons)
      values (${req.chat.id}, ${u.id}, ${req.user_chat_id ?? null}, ${s.verdict === "decline" ? "declined" : "challenged"}::join_status, ${s.score}, ${s.reasons})
      returning id`;
  if (s.verdict === "decline") {
    await ctx.tg.call("declineChatJoinRequest", { chat_id: req.chat.id, user_id: u.id });
    return;
  }
  const rows = JOIN_ROLES.map((r) => [{ text: r.label, data: `j:r:${jr.id}:${r.key}` }]);
  await ctx.tg.send(req.user_chat_id ?? u.id,
    `Hi ${u.first_name ?? ""}! Thanks for your request to join <b>Malaysia Dental Locum</b>.\n\nThis group is for the Malaysian dental community. Which best describes you?`,
    { reply_markup: kb(rows) });
}

export async function onJoinCallback(ctx: Ctx, cq: Any, parts: string[]) {
  const [, kind, jrId, val] = parts;
  const [jr] = await ctx.sql`select * from join_requests where id = ${jrId} and tg_user_id = ${cq.from.id}`;
  const chat = cq.message.chat.id;
  if (!jr || !["pending", "challenged"].includes(jr.status)) {
    await ctx.tg.answer(cq.id, "This request has expired. Please request to join again.");
    return;
  }
  if (kind === "r") {
    if (val === "other") {
      await ctx.sql`update join_requests set status = 'declined', answer = 'other', decided_at = now() where id = ${jrId}`;
      await ctx.tg.call("declineChatJoinRequest", { chat_id: Number(jr.chat_id), user_id: cq.from.id });
      await ctx.tg.edit(chat, cq.message.message_id, `This group is only for the dental community. You can still browse jobs here: ${ctx.env.WEB_URL}`);
      return;
    }
    await ctx.sql`update join_requests set answer = ${val} where id = ${jrId}`;
    const c = captcha(Number(jrId) * 7919 + 13);
    await ctx.tg.edit(chat, cq.message.message_id, "Last step: please tap the 🦷 tooth.", {
      reply_markup: kb([c.options.map((o, i) => ({ text: o, data: `j:c:${jrId}:${i}` }))]),
    });
    return;
  }
  if (kind === "c") {
    const c = captcha(Number(jrId) * 7919 + 13);
    if (Number(val) !== c.answerIndex) {
      await ctx.sql`update join_requests set status = 'declined', decided_at = now(), reasons = array_append(reasons, 'captcha_fail') where id = ${jrId}`;
      await ctx.tg.call("declineChatJoinRequest", { chat_id: Number(jr.chat_id), user_id: cq.from.id });
      await ctx.tg.edit(chat, cq.message.message_id, "Sorry, that was not correct. You may request to join again.");
      return;
    }
    await ctx.tg.call("approveChatJoinRequest", { chat_id: Number(jr.chat_id), user_id: cq.from.id });
    await ctx.sql`update join_requests set status = 'approved', decided_at = now() where id = ${jrId}`;
    await upsertTgProfile(ctx, cq.from);
    await ctx.tg.edit(chat, cq.message.message_id,
      "✅ Welcome to Malaysia Dental Locum!\n\nGet matching jobs by DM, post jobs in one message and track applicants: tap Start below.",
      { reply_markup: kb([[{ text: "🔔 Start: job alerts & posting", url: `https://t.me/${ctx.env.TG_BOT_USERNAME}?start=onb` }]]) });
  }
}
