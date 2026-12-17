// Onboarding screens: sign-in gate + first-time details (real web dist, mocked API). Adds ui-gp/signin.png, onboard-1.png, onboard-2.png + coords.
const { chromium } = require('playwright'); const { spawn } = require('node:child_process'); const fs = require('node:fs');
const J = (b, s = 200) => ({ status: s, contentType: 'application/json', body: JSON.stringify(b) });
const states = [[14,'Kuala Lumpur'],[15,'Selangor'],[1,'Johor']].map(([id,name]) => ({ id, level: 1, parent_id: null, name }));
const blank = { tg_user_id: 1, display_name: 'Aisyah', full_name: null, phone: null, role: 'doctor', segment: 'gp', roles: [], consent: {}, details_complete: false };
(async () => {
  const srv = spawn('python3', ['-m', 'http.server', '4176', '-d', '/tmp/claude-0/s/283794589567/scratchpad/gpweb/dist'], { stdio: 'ignore' });
  await new Promise((r) => setTimeout(r, 800));
  const b = await chromium.launch(); const C = JSON.parse(fs.readFileSync('ui-gp/coords.json'));
  const ctxFor = async (signedIn) => {
    const ctx = await b.newContext({ viewport: { width: 430, height: 900 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    if (signedIn) await ctx.addInitScript(() => localStorage.setItem('jl_token', 'demo'));
    await ctx.route('**/telegram.org/**', (r) => r.abort());
    await ctx.route('**/api/**', (r) => { const p = new URL(r.request().url()).pathname.replace(/^.*\/api/, '');
      if (p === '/me') return signedIn ? r.fulfill(J(blank)) : r.fulfill(J({ error: 'unauthorized' }, 401));
      if (p === '/regions') return r.fulfill(J(states)); return r.fulfill(J({})); });
    return ctx.newPage();
  };
  const bx = async (scr, key, loc) => { const bb = await loc.first().boundingBox().catch(() => null); if (bb) (C[scr] ??= {})[key] = [bb.x, bb.y, bb.width, bb.height]; };
  let pg = await ctxFor(false);
  await pg.goto('http://localhost:4176/#/profile'); await pg.reload(); await pg.waitForTimeout(900);
  // stand-in for the Telegram Login Widget (loads from telegram.org in production)
  await pg.evaluate(() => { const h = document.querySelector('.signin'); const d = document.createElement('div'); d.id = 'fakew';
    d.style.cssText = 'margin:18px 0;display:inline-flex;align-items:center;gap:10px;background:#54a9eb;color:#fff;border-radius:22px;padding:11px 22px;font:600 15px system-ui';
    d.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24"><path fill="#fff" d="M5.5 11.7l11.6-4.5c.5-.2 1 .1.8.9l-2 9.3c-.1.6-.5.8-1 .5l-2.9-2.2-1.4 1.4c-.2.2-.3.3-.6.3l.2-3 5.4-4.9c.2-.2 0-.3-.4-.1L8.5 13.5l-2.9-.9c-.6-.2-.6-.6.1-.9z"/></svg>Log in with Telegram';
    h.querySelector('.widget').replaceChildren(d); });
  await pg.screenshot({ path: 'ui-gp/signin.png' }); await bx('signin', 'btn', pg.locator('#fakew')); await bx('signin', 'card', pg.locator('.signin'));
  pg = await ctxFor(true);
  await pg.goto('http://localhost:4176/#/details'); await pg.reload(); await pg.waitForTimeout(900);
  await pg.screenshot({ path: 'ui-gp/onboard-1.png' });
  await bx('onboard-1', 'roles', pg.locator('fieldset').first()); await bx('onboard-1', 'doctor', pg.getByText('Doctor').first());
  await pg.getByText('🩺 Doctor').first().click().catch(() => {}); await pg.waitForTimeout(300);
  await pg.screenshot({ path: 'ui-gp/onboard-1b.png' });
  await pg.evaluate(() => window.scrollTo(0, 480)); await pg.waitForTimeout(200);
  await pg.screenshot({ path: 'ui-gp/onboard-2.png' });
  fs.writeFileSync('ui-gp/coords.json', JSON.stringify(C, null, 1)); await b.close(); srv.kill();
})().catch((e) => { console.error(e); process.exit(1); });
