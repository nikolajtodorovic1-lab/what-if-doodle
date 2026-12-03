// What If Doodle — the ink layer. Every colour the engine sets goes through here and comes out black, white or grey,
// so the same drawings render as a black-and-white doodle:
//   'char'  people: white bodies + heads with black outlines, black dot eyes and mouths (the white face features flip to black)
//   'thing' props, held things, effects: light colours -> white, mid -> light grey, dark -> black
//   'ov'    overlays: light text on dark boxes is inverted to black text on white boxes
//   'off'   colours pass through unchanged (backdrops are drawn in colour, then traced into line art by inkBackdrop)
'use strict';
(function () {
const INK = { mode: 'thing' };
const cache = { char: new Map(), thing: new Map(), ov: new Map() };
function parse(c) {
  if (typeof c !== 'string') return null; const s = c.trim().toLowerCase();
  if (s === 'white') return [255, 255, 255, 1]; if (s === 'black') return [0, 0, 0, 1]; if (s === 'transparent') return [0, 0, 0, 0];
  let m = s.match(/^#([0-9a-f]{3,8})$/);
  if (m) { let h = m[1]; if (h.length <= 4) h = h.split('').map(x => x + x).join(''); const n = [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); return [...n, h.length === 8 ? parseInt(h.substr(6, 2), 16) / 255 : 1]; }
  m = s.match(/^rgba?\(([^)]+)\)$/); if (m) { const p = m[1].split(/[\s,\/]+/).filter(Boolean).map(parseFloat); return [p[0], p[1], p[2], p[3] != null ? p[3] : 1]; }
  return null;
}
const lum = (r, g, b) => (.2126 * r + .7152 * g + .0722 * b) / 255;
const out = (v, a) => a >= 1 ? v : `rgba(${parseInt(v.substr(1, 2), 16)},${parseInt(v.substr(3, 2), 16)},${parseInt(v.substr(5, 2), 16)},${a})`;
const CHAR_EXACT = { '#151517': '#ffffff', '#fff': '#111111', '#ffffff': '#111111', '#fbfbfb': '#ffffff' };
function map(c) {
  const mode = INK.mode; if (mode === 'off' || typeof c !== 'string') return c;
  const C = cache[mode]; if (C.has(c)) return C.get(c);
  let r = c; const k = c.trim().toLowerCase(), p = parse(c);
  if (mode === 'char' && CHAR_EXACT[k]) r = CHAR_EXACT[k];
  else if (mode === 'char' && p && p[3] < .35 && lum(p[0], p[1], p[2]) < .3 && k.replace(/\s/g, '') !== 'rgba(0,0,0,.22)') r = 'rgba(0,0,0,0)'; // no shading on the clean white bodies (the floor shadow stays)
  else if (p) {
    const L = lum(p[0], p[1], p[2]);
    if (mode === 'char') r = out(L < .42 ? '#111111' : '#ffffff', p[3]);
    else if (mode === 'thing') r = out(L < .26 ? '#111111' : L < .55 ? '#d4d4d4' : '#ffffff', p[3]);
    else { const I = 1 - L; r = out(I < .38 ? '#111111' : I < .62 ? '#8c8c8c' : '#ffffff', p[3]); }
  }
  C.set(c, r); return r;
}
function patch(proto) {
  if (!proto) return;
  for (const k of ['fillStyle', 'strokeStyle', 'shadowColor']) {
    const d = Object.getOwnPropertyDescriptor(proto, k); if (!d) continue;
    Object.defineProperty(proto, k, { configurable: true, get() { return d.get.call(this); }, set(v) { d.set.call(this, map(v)); } });
  }
}
patch(window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype);
patch(window.OffscreenCanvasRenderingContext2D && OffscreenCanvasRenderingContext2D.prototype);
const addStop = CanvasGradient.prototype.addColorStop;
CanvasGradient.prototype.addColorStop = function (o, c) { return addStop.call(this, o, map(c)); };
INK.run = (mode, fn) => { const m = INK.mode; INK.mode = mode; try { return fn(); } finally { INK.mode = m; } };

// trace a colour backdrop into line art: colour edges become grey-black lines on white, flat areas and soft gradients go white
INK.trace = (src, strength = 1) => {
  const w = src.width, h = src.height, sc = src.getContext('2d'); const d = sc.getImageData(0, 0, w, h).data;
  const o = sc.createImageData(w, h), od = o.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let m = 0;
    if (x > 0 && y > 0 && x < w - 1 && y < h - 1) {
      for (let ch = 0; ch < 3; ch++) {
        const P = (dx, dy) => d[((y + dy) * w + x + dx) * 4 + ch];
        const gx = P(1, -1) + 2 * P(1, 0) + P(1, 1) - P(-1, -1) - 2 * P(-1, 0) - P(-1, 1);
        const gy = P(-1, 1) + 2 * P(0, 1) + P(1, 1) - P(-1, -1) - 2 * P(0, -1) - P(1, -1);
        m = Math.max(m, Math.abs(gx) + Math.abs(gy));
      }
    }
    const i = (y * w + x) * 4; const dark = lum(d[i], d[i + 1], d[i + 2]) < .1 ? 40 : 0;   // thick dark outlines stay a little inked
    const v = 255 - Math.min(175, Math.max(0, (m - 60) * .55 * strength) + dark);
    od[i] = od[i + 1] = od[i + 2] = v; od[i + 3] = 255;
  }
  const outC = document.createElement('canvas'); outC.width = w; outC.height = h; outC.getContext('2d').putImageData(o, 0, 0);
  return outC;
};
WIS.INK = INK;
})();
