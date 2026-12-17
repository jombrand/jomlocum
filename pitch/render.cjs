const { chromium } = require('playwright');
const { spawn } = require('node:child_process');
const path = require('node:path');
const [,, html, out, fps='30'] = process.argv;
const DUR = Number(process.argv[5] || 30), F = Number(fps), N = DUR * F;
(async()=>{
const b = await chromium.launch();
const pg = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
await pg.goto('file://' + path.resolve(html));
await pg.evaluate(() => document.fonts.ready);
const ff = spawn('ffmpeg', ['-y','-loglevel','error','-f','image2pipe','-framerate',String(F),'-i','-','-c:v','libx264','-pix_fmt','yuv420p','-crf','18','-preset','medium','-movflags','+faststart',out], { stdio: ['pipe','inherit','inherit'] });
for (let i = 0; i < N; i++) {
  await pg.evaluate((t) => window.seek(t), i / F);
  const buf = await pg.screenshot({ type: 'jpeg', quality: 88 });
  if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
}
ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close();
console.log('done', out);
})();
