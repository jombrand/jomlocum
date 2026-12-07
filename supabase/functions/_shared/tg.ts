// Minimal Telegram Bot API client. Injectable fetch → deterministic tests. Global pacing ≤ 30 msg/s.
export type Fetch = typeof fetch;

export interface TgResult<T = unknown> { ok: boolean; result?: T; description?: string; error_code?: number }

export class Tg {
  private last = 0;
  constructor(private token: string, private f: Fetch = fetch, private minGapMs = 35) {}

  async call<T = unknown>(method: string, body: Record<string, unknown> = {}): Promise<TgResult<T>> {
    const wait = this.last + this.minGapMs - Date.now();
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    this.last = Date.now();
    for (let attempt = 0; attempt < 3; attempt++) {
      const res = await this.f(`https://api.telegram.org/bot${this.token}/${method}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      const j = await res.json() as TgResult<T> & { parameters?: { retry_after?: number } };
      if (j.error_code === 429 && attempt < 2) {
        await new Promise((r) => setTimeout(r, Math.min(20, j.parameters?.retry_after ?? 1) * 1000));
        continue;
      }
      if (!j.ok) console.warn(`tg ${method} failed: ${j.error_code} ${j.description}`);
      return j;
    }
    return { ok: false, description: "rate limited" };
  }

  send(chat_id: number, text: string, extra: Record<string, unknown> = {}) {
    return this.call<{ message_id: number }>("sendMessage", {
      chat_id, text, parse_mode: "HTML", link_preview_options: { is_disabled: true }, ...extra,
    });
  }
  edit(chat_id: number, message_id: number, text: string, extra: Record<string, unknown> = {}) {
    return this.call("editMessageText", {
      chat_id, message_id, text, parse_mode: "HTML", link_preview_options: { is_disabled: true }, ...extra,
    });
  }
  doc(chat_id: number, document: string, caption: string, extra: Record<string, unknown> = {}) {
    return this.call<{ message_id: number }>("sendDocument", { chat_id, document, caption, parse_mode: "HTML", ...extra });
  }
  del(chat_id: number, message_id: number) { return this.call("deleteMessage", { chat_id, message_id }); }
  answer(callback_query_id: string, text?: string) { return this.call("answerCallbackQuery", { callback_query_id, text }); }
}

export const kb = (rows: { text: string; data?: string; url?: string; web_app?: string }[][]) => ({
  inline_keyboard: rows.map((r) => r.map((b) =>
    b.url ? { text: b.text, url: b.url } : b.web_app ? { text: b.text, web_app: { url: b.web_app } } : { text: b.text, callback_data: b.data })),
});
