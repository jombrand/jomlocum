// Pre-merge check for the web shell with the REAL Telegram scripts (needs network to telegram.org).
// Usage: (cd web && VITE_CSP=on VITE_API_URL=<api> npm run build) && NODE_PATH=<playwright> node scripts/smoke_web.cjs
// Fails on any CSP violation, page error, or a Mini App load that never calls /auth.
const { chromium } = require('playwright'); const { spawn } = require('child_process');
const srv = spawn('python3', ['-m', 'http.server', '4173', '-d', 'web/dist'], { stdio: 'ignore' });
async function run(label, url, expectAuth) {
  const b = await chromium.launch(); const pg = await b.newPage(); const bad = []; let authCalled = false;
  pg.on('console', m => { if (/Content Security Policy|Refused to/i.test(m.text())) bad.push(m.text().slice(0, 200)); });
  pg.on('pageerror', e => bad.push('pageerror: ' + e.message));
  pg.on('request', r => { if (/\/auth$/.test(r.url())) authCalled = true; });
  await pg.goto(url); await pg.waitForTimeout(4000);
  if (expectAuth && !authCalled) bad.push('Mini App path never called /auth');
  console.log(bad.length ? 'FAIL' : 'ok  ', label, bad.join(' | ')); await b.close(); return bad.length;
}
(async () => {
  await new Promise(r => setTimeout(r, 800));
  const hash = '#tgWebAppData=' + encodeURIComponent('user=%7B%22id%22%3A1%7D&auth_date=1&hash=x') + '&tgWebAppVersion=8.0&tgWebAppPlatform=android&tgWebAppThemeParams=%7B%7D';
  const n = (await run('Mini App', 'http://localhost:4173/' + hash, true)) + (await run('Login Widget gate', 'http://localhost:4173/#/my', false));
  srv.kill(); process.exit(n ? 1 : 0);
})();
