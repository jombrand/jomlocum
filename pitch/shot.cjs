const { chromium } = require('playwright'); const path = require('node:path');
const [,, html, ...ts] = process.argv;
(async()=>{
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
await pg.goto('file://' + path.resolve(html));
for (const t of ts) { await pg.evaluate((t) => window.seek(t), Number(t)); await pg.screenshot({ path: `/tmp/claude-0/s/283794589567/scratchpad/${path.basename(html,'.html')}-${t}.png` }); }
await b.close();
})();
