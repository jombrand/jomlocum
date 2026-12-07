// Group setup (D-31): General visible + directory pinned, legacy topic closed with a moved notice. Real PG + fake Telegram.
import { assert, assertEquals } from "jsr:@std/assert@1";
import postgres from "npm:postgres@3.4.5";
import { Tg } from "../_shared/tg.ts";
import { runSetup } from "../_shared/setup.ts";

const DB = Deno.env.get("TEST_DB_URL");
const GID = -1009;

Deno.test({ name: "setup group phase: General directory + legacy moved notice, idempotent", ignore: !DB, sanitizeResources: false, sanitizeOps: false }, async () => {
  const sql = postgres(DB!, { prepare: false, max: 2, onnotice: () => {} });
  await sql`delete from tg_topics`; await sql`delete from app_kv where key like 'pin:%'`; await sql`delete from tg_topic_seen`;
  await sql`insert into tg_topic_seen (thread_id, name) values (444, 'Locum & Vacancies'), (486, 'Dental Courses & Events')`;
  const calls: { method: string; body: any }[] = [];
  let mid = 100, tid = 900;
  const f = (async (url: string, init: RequestInit) => {
    const method = String(url).split("/").pop()!;
    const body = init?.body ? JSON.parse(String(init.body)) : {};
    calls.push({ method, body });
    const R: Record<string, unknown> = {
      getMe: { id: 7, username: "JomLocumBot", can_read_all_group_messages: true },
      getChat: { id: GID, title: "MDL", username: "malaysiadental", is_forum: true, join_by_request: true },
      getChatAdministrators: [], getWebhookInfo: { url: "", pending_update_count: 0 },
      getChatMember: { status: "administrator", can_delete_messages: true, can_restrict_members: true, can_invite_users: true, can_pin_messages: true, can_manage_topics: true },
      createForumTopic: { message_thread_id: ++tid }, sendMessage: { message_id: ++mid },
    };
    return new Response(JSON.stringify({ ok: true, result: R[method] ?? true }));
  }) as typeof fetch;
  const opts = { phase: "group" as const, groupId: GID, groupUsername: "malaysiadental", webhookUrl: "https://x/bot", webhookSecret: "s", webUrl: "https://app" };
  const out = await runSetup(new Tg("1:T", f, 0), sql as never, opts);
  assert(out.ok, out.log.join("\n"));
  assert(calls.some((c) => c.method === "unhideGeneralForumTopic"));
  assert(!calls.some((c) => c.method === "hideGeneralForumTopic"));
  const dir = calls.find((c) => c.method === "sendMessage" && /Where to go/.test(c.body.text));
  assert(dir && dir.body.message_thread_id === undefined, "directory goes to General");
  assert(dir.body.text.includes("https://t.me/malaysiadental/444"), "feed adopted from legacy 444");
  assert(calls.some((c) => c.method === "closeForumTopic" && c.body.message_thread_id === 486));
  const moved = calls.find((c) => c.method === "sendMessage" && c.body.message_thread_id === 486);
  assert(moved && /Dental Events/.test(moved.body.text));
  // second run edits pins in place, sends nothing new
  calls.length = 0;
  await runSetup(new Tg("1:T", f, 0), sql as never, opts);
  assertEquals(calls.filter((c) => c.method === "sendMessage").length, 0);
  await sql`delete from tg_topics`; await sql`delete from app_kv where key like 'pin:%'`; await sql`delete from tg_topic_seen`;
  await sql.end();
});
