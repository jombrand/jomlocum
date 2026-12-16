// LocumJom logo kit. Family: Simple Complex v2 (piece of the root, one accent). Run: NODE_PATH=/opt/node-tools/node_modules node build.mjs
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LOCKUPS_V2, BRANCHES, COLORS, branchGroup, rootGroup, ROOT_VB, lockupV2SVG } from './src/mark.js';
const here = dirname(fileURLToPath(import.meta.url));
process.chdir(here);
const require = createRequire('/opt/node-tools/node_modules/');
const { chromium } = require('playwright');
const outline = (r) => JSON.parse(execFileSync('python3', ['src/outline.py'], { input: JSON.stringify([r]) }).toString());
const { arang: A, kertas: K, aqua: Q } = COLORS;
const key = 'locumjom';

// Wordmark: "locum" 600 + "jom" 300 (family rule inverted in order only; weights 600/300 as every sub-brand)
const o1 = outline({ text: 'locum', x: 78, y: 52, size: 50, weight: 600, ls: -1.4, stretch: 100 });
const o2 = outline({ text: 'jom', x: o1.right, y: 52, size: 50, weight: 300, ls: -1.4, stretch: 100 });
const d = o1.d + ' ' + o2.d, W = Math.ceil(o2.right + 6);
LOCKUPS_V2[key] = { vb: [0, 0, W, 72], mark: { kind: 'branch', key, x: 0, y: 4, h: 64 }, runs: [] };
// alt (family order) jomlocum
const a1 = outline({ text: 'jom', x: 78, y: 52, size: 50, weight: 300, ls: -1.4, stretch: 100 });
const a2 = outline({ text: 'locum', x: a1.right, y: 52, size: 50, weight: 600, ls: -1.4, stretch: 100 });
const dAlt = a1.d + ' ' + a2.d, WAlt = Math.ceil(a2.right + 6);

const lock = (theme, markColor, dd = d, w = W) => {
  LOCKUPS_V2[key].vb[2] = w;
  return lockupV2SVG({ brand: key, theme, outlined: dd, markColor });
};
const fgOf = (t) => (t === 'dark' ? K : A);
const markSVG = (c, bg) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-8 -8 116 116" role="img" aria-label="LocumJom">${bg ? `<rect x="-8" y="-8" width="116" height="116" fill="${bg}"/>` : ''}${branchGroup(key, c)}</svg>`;
// Stacked: mark over wordmark, centred
const stacked = (theme, mc) => {
  const fg = fgOf(theme);
  const tw = W - 78; // wordmark width
  const vw = Math.max(tw, 100) + 40, vh = 100 + 20 + 60;
  const mx = (vw - 100) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vw} ${vh}" role="img" aria-label="LocumJom"><g transform="translate(${mx} 6) scale(${100 / 116}) translate(8 8)">${branchGroup(key, mc)}</g><g transform="translate(${(vw - tw) / 2 - 78} ${100 + 10})"><path d="${d}" fill="${fg}"/></g></svg>`;
};
const rootLit = (fg) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${ROOT_VB.join(' ')}" role="img" aria-label="Simple Complex family">${rootGroup({ fg, lit: true })}</svg>`;

const browser = await chromium.launch();
const page = await browser.newPage();
async function shot(svg, file, w, h, bg = 'transparent', pad = 0) {
  await page.setViewportSize({ width: w, height: h });
  await page.setContent(`<html><body style="margin:0;background:${bg};width:${w}px;height:${h}px;display:grid;place-items:center"><div style="width:${w - pad * 2}px;height:${h - pad * 2}px;display:grid;place-items:center">${svg.replace('<svg ', '<svg style="width:100%;height:100%" ')}</div></body></html>`);
  await page.screenshot({ path: file, omitBackground: bg === 'transparent' });
}
mkdirSync('logo', { recursive: true });
const vb = (s) => s.match(/viewBox="[^"]*(?: |")(\d+(?:\.\d+)?) (\d+(?:\.\d+)?)"/);
const dims = (svg) => { const m = svg.match(/viewBox="([-\d. ]+)"/)[1].split(' ').map(Number); return [m[2], m[3]]; };
const out = {};
for (const theme of ['light', 'dark']) {
  const mc = theme === 'dark' ? Q : A;
  out[`lockup-${theme}`] = lock(theme, mc);
  out[`lockup-family-order-${theme}`] = lock(theme, mc, dAlt, WAlt);
  out[`stacked-${theme}`] = stacked(theme, mc);
  out[`mark-${theme}`] = markSVG(mc);
}
out['mark-aqua'] = markSVG(Q);
out['mark-mono-black'] = markSVG('#000');
out['mark-mono-white'] = markSVG('#fff');
out['family-light'] = rootLit(A);
out['family-dark'] = rootLit(K);
for (const [n, svg] of Object.entries(out)) {
  writeFileSync(`logo/locumjom-${n}.svg`, svg);
  const [w, h] = dims(svg);
  const k = n.startsWith('mark') || n.startsWith('family') ? 0 : 4;
  if (k) await shot(svg, `logo/locumjom-${n}@4x.png`, Math.round(w * k), Math.round(h * k));
  else { const W2 = n.startsWith('stacked') ? 900 : 1800; await shot(svg, `logo/locumjom-${n}@4x.png`, W2, Math.round(W2 * h / w)); }
}
// App icon, favicon, Telegram avatar (square, Arang ground, aqua dome)
const icon = markSVG(Q);
await shot(icon, 'logo/app-icon-1024.png', 1024, 1024, A, 230);
await shot(icon, 'logo/telegram-avatar-512.png', 512, 512, A, 115);
for (const s of [32, 180, 512]) await shot(icon, `logo/favicon-${s}.png`, s, s, A, Math.round(s * 0.2));
// Social cards on Arang: 1200x630 (link preview) and 1280x640 (Telegram post header)
const card = (w, h) => {
  const L = lock('dark', Q);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${A}"/><g transform="translate(${w * 0.08} ${h * 0.3}) scale(${(w * 0.5) / W})">${L.replace(/^<svg[^>]*>/, '').replace('</svg>', '')}</g><text x="${w * 0.08}" y="${h * 0.74}" font-family="Archivo, Arial" font-size="${h * 0.07}" font-weight="300" fill="${K}">Dental locum jobs, Malaysia</text><text x="${w * 0.08}" y="${h * 0.88}" font-family="IBM Plex Mono, monospace" font-size="${h * 0.036}" fill="${COLORS.graphite}">[ @malaysiadental  ·  dental.locumjom.com ]</text><g transform="translate(${w * 0.64} ${h * 0.16}) scale(${(h * 0.62) / 116}) translate(8 8)">${branchGroup(key, Q).replace('stroke-width="11"', 'stroke-width="5"')}</g></svg>`;
};
await shot(card(1200, 630), 'logo/social-card-1200x630.png', 1200, 630);
await shot(card(1280, 640), 'logo/telegram-header-1280x640.png', 1280, 640);
await browser.close();
console.log('ok', Object.keys(out).length, 'svgs; width', W);
