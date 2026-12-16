// Simple Complex v2 — family mark system. Pure string builders (browser + Node).
// Root = R3 · Solved, all-line (G2): nine pieces on a 3×3 grid, every piece faces the core; the dot is the only solid.
// Branches take one piece each, unlabelled (the family link is a riddle). Colours = H3.

export const COLORS = { arang: '#111214', kertas: '#F4F4F2', graphite: '#8C8D90', cobalt: '#7CA7FF', tangerine: '#F9875E', lime: '#8BBD50', aqua: '#4FC9BE' };
const { arang: A, kertas: K } = COLORS;

export const STROKE = { heavy: 9, light: 5.4 }; // on a 100-unit cell
export const GAP = 8;

// Piece paths on a 100×100 cell. "heavy" pieces carry the v1 DNA (swirl, line, ring).
export const PIECES = {
  swirl: { d: 'M6 50 C 20 8, 50 92, 64 50 S 36 8, 50 36 S 86 88, 94 50', heavy: true },
  straight: { d: 'M6 50 H94', heavy: true },
  ring: { d: 'M50 16 A34 34 0 1 1 49.99 16 Z', heavy: true },
  // quarter discs, named by where the curve bulges
  qTL: { d: 'M92 92 V8 A84 84 0 0 0 8 92 Z' }, qTR: { d: 'M8 92 V8 A84 84 0 0 1 92 92 Z' },
  qBL: { d: 'M92 8 V92 A84 84 0 0 1 8 8 Z' }, qBR: { d: 'M8 8 V92 A84 84 0 0 0 92 8 Z' },
  // half discs, named by where the flat side sits
  hBottom: { d: 'M8 92 A42 42 0 0 1 92 92 Z' }, hTop: { d: 'M8 8 A42 42 0 0 0 92 8 Z' },
};

// [piece, col, row, owner]
export const ROOT_LAYOUT = [
  ['qTL', 0, 0], ['hBottom', 1, 0, 'locumjom'], ['qTR', 2, 0, 'jomparttime'],
  ['swirl', 0, 1, 'jombrand'], ['ringdot', 1, 1, 'jomjoin'], ['straight', 2, 1],
  ['qBL', 0, 2], ['hTop', 1, 2], ['qBR', 2, 2],
];

export const BRANCHES = {
  jombrand: { piece: 'swirl', accent: COLORS.cobalt, rest: 'brand', name: 'Jombrand' },
  jomparttime: { piece: 'qTR', accent: COLORS.tangerine, rest: 'parttime', name: 'JomPartTime' },
  jomjoin: { piece: 'ring', accent: COLORS.lime, rest: 'join', name: 'JomJoin' },
  locumjom: { piece: 'person', accent: COLORS.aqua, rest: 'locum', name: 'LocumJom' },
};

export function pieceSVG(name, x, y, c, { stroke } = {}) {
  const t = `translate(${x} ${y})`;
  // LocumJom: a person. Shoulders = the root's dome piece; head = the root's solid core dot. Same 100-cell, same stroke.
  if (name === 'person') {
    const w = stroke ?? STROKE.heavy;
    return `<g transform="${t}"><path d="M12 94 A38 38 0 0 1 88 94 Z" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/><circle cx="50" cy="27" r="15" fill="${c}"/></g>`;
  }
  if (name === 'ringdot') {
    const ring = typeof c === 'object' ? c.ring : c, dot = typeof c === 'object' ? c.dot : c;
    return `<g transform="${t}"><circle cx="50" cy="50" r="38" fill="none" stroke="${ring}" stroke-width="${STROKE.heavy}"/><circle cx="50" cy="50" r="18" fill="${dot}"/></g>`;
  }
  const p = PIECES[name];
  const w = stroke ?? (p.heavy ? STROKE.heavy : STROKE.light);
  return `<path transform="${t}" d="${p.d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
}

const ROOT_W = 3 * 100 + 2 * GAP;
export const ROOT_VB = [-14, -14, ROOT_W + 28, ROOT_W + 28];

// Root emblem. lit: branch pieces in their accent, the rest dimmed. build: show the construction cells.
export function rootGroup({ fg = A, lit = false, build = false } = {}) {
  const dim = fg === A ? 'rgba(17,18,20,.2)' : 'rgba(244,244,242,.22)';
  let s = '';
  if (build) s += ROOT_LAYOUT.map(([, c, r]) => `<rect x="${c * (100 + GAP)}" y="${r * (100 + GAP)}" width="100" height="100" fill="none" stroke="${dim}" stroke-dasharray="3 4"/>`).join('');
  s += ROOT_LAYOUT.map(([name, c, r, owner]) => {
    let col = fg;
    if (lit) {
      col = owner ? BRANCHES[owner].accent : dim;
      if (name === 'ringdot') col = { ring: BRANCHES.jomjoin.accent, dot: fg };
    }
    return pieceSVG(name, c * (100 + GAP), r * (100 + GAP), col);
  }).join('');
  return s;
}

export function rootSVG({ fg = A, lit = false, build = false, px } = {}) {
  const size = px ? ` width="${px}" height="${px}"` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${ROOT_VB.join(' ')}"${size} role="img" aria-label="Simple Complex">${rootGroup({ fg, lit, build })}</svg>`;
}

// A branch mark is its single piece, drawn heavier so it holds up alone at small sizes.
export function branchGroup(key, fg) {
  return pieceSVG(BRANCHES[key].piece, 0, 0, fg, { stroke: 11 });
}
export function branchSVG(key, { fg = BRANCHES[key].accent, px } = {}) {
  const size = px ? ` width="${px}" height="${px}"` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-8 -8 116 116"${size} role="img" aria-label="${BRANCHES[key].name}">${branchGroup(key, fg)}</svg>`;
}

// Lockups. Text runs are data so the kit builder can outline them; `after` places a run right after another run.
const FONT = `font-family="Archivo, 'Helvetica Neue', Arial, sans-serif"`;
export const LOCKUPS_V2 = {
  'simple-complex': { vb: [0, 0, 360, 124], mark: { kind: 'root', x: 0, y: 2, h: 120 },
    runs: [{ text: 'Simple', x: 150, y: 56, size: 54, weight: 200, ls: -1.6 }, { text: 'Complex', x: 150, y: 112, size: 54, weight: 200, ls: -1.6 }] },
  ...Object.fromEntries(Object.entries(BRANCHES).map(([k, b]) => [k, {
    vb: [0, 0, 92 + Math.round((3 + b.rest.length) * 27.5), 72], mark: { kind: 'branch', key: k, x: 0, y: 4, h: 64 },
    runs: [{ text: 'jom', x: 86, y: 52, size: 50, weight: 300, ls: -1.4 }, { text: b.rest, after: 0, y: 52, size: 50, weight: 600, ls: -1.4 }],
  }])),
};

export function lockupV2SVG({ brand = 'simple-complex', theme = 'light', outlined = null, markColor, width } = {}) {
  const L = LOCKUPS_V2[brand];
  const fg = theme === 'dark' ? K : A;
  const [x, y, w, h] = L.vb;
  const m = L.mark;
  const mc = markColor ?? (m.kind === 'branch' ? BRANCHES[m.key].accent : fg);
  const markG = m.kind === 'root'
    ? `<g transform="translate(${m.x} ${m.y}) scale(${m.h / ROOT_VB[2]}) translate(14 14)">${rootGroup({ fg: mc })}</g>`
    : `<g transform="translate(${m.x} ${m.y}) scale(${m.h / 116}) translate(8 8)">${branchGroup(m.key, mc)}</g>`;
  let text;
  if (outlined) text = `<path d="${outlined}" fill="${fg}"/>`;
  else if (L.runs.some((r) => r.after != null)) {
    const [a, b] = L.runs;
    text = `<text ${FONT} x="${a.x}" y="${a.y}" font-size="${a.size}" letter-spacing="${a.ls}" fill="${fg}"><tspan font-weight="${a.weight}">${a.text}</tspan><tspan font-weight="${b.weight}">${b.text}</tspan></text>`;
  } else text = L.runs.map((r) => `<text ${FONT} x="${r.x}" y="${r.y}" font-size="${r.size}" font-weight="${r.weight}" letter-spacing="${r.ls}" fill="${fg}">${r.text}</text>`).join('');
  const size = width ? ` width="${width}" height="${(width * h) / w}"` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}"${size} role="img" aria-label="${brand}">${markG}${text}</svg>`;
}
