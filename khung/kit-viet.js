// Bộ hình giấy Việt Nam dùng lại cho mọi phim: cây, người, nhà, chùa, biển chữ, lều, hồ sen... Xem tham-khao/bo-hinh.md
// Dựng trên papercraft (MIT, (c) 2026 Shikhar). Đơn vị: người lớn cao khoảng 5, cây 8-13, khung dọc rộng khoảng 17 khi máy cách 42.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { boxFold, imageCard, makeCard } from 'papercraft/lib/paperkit-3d.js';
export const FONT = '"Segoe UI Black", "Be Vietnam Pro Black", "Arial Black", sans-serif';
export const ring = (cx, cz, rx, rz, w0 = 0.06, n = 34) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.283, w = 1 + w0 * Math.sin(a * 3 + cx) + w0 * 0.6 * Math.sin(a * 5 + cz); return [cx + Math.cos(a) * rx * w, cz + Math.sin(a) * rz * w]; });

export function taoKit(H, mau = {}, hat = 21) {
const D = P2.draw2; const { fillLeaf, fillLimb } = P2;
const C = { leaf: '#3f8064', leafD: '#2c6450', leafL: '#6da57c', gold: '#d9a441', bark: '#6a4c3a', banana: '#7fae6a', bananaD: '#5c8c56', wall: '#e2b65a', col: '#8f3b2c', wood: '#6b3f2a', tile: '#b5523a', tileD: '#8c3a2a',
  cream: '#f5ead2', rock: '#8a867c', lam: '#8ba3b5', navy: '#2f4a72', skin: '#ebc7a2', hair: '#2b2320', green: '#129150', pink: '#e9a6ac', red: '#b9402f', ...mau };
const V = { leaf: '#4c7a3c', leafD: '#3a6232', leafL: '#6f9a4c', bronze: '#c99a48', fruit: '#b3b04a', spike: '#6f7a2c', fruitHi: '#dcd788', bark: '#6b4630', pepper: '#3f6a38', berry: '#c2452d', pole: '#8a6a4a',
  tile: '#b9573a', wall: '#efdcb8', door: '#3f6f80', window: '#ffc45a', cream: '#f4e8cc', jar: '#8a5634', bamboo: '#c9a25e', hen: '#b8612e', hat: '#e4c886', ...mau };
let rnd = P2.rng(hat);
const popup = (a, b, o) => H.popup(a, b, o);
const VI_TRI_HOA = [];                                   // chỗ có hoa, cho bướm đậu

// ==== cây ====
function crownPiece(seed, { w = 8, h = 10, leaf = C.leaf, light = C.leafL, hoa = null, fat = 0.62 } = {}) {
  const r0 = P2.rng(seed), L = []; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; L.push([Math.cos(a) * w * 0.3 * (0.9 + r0() * 0.2), h * 0.66 + Math.sin(a) * h * 0.2 * (0.9 + r0() * 0.2), w * (0.17 + r0() * 0.04)]); } L.push([0, h * 0.66, w * 0.3]);
  const tw = w * 0.1, pts = P2.fromDrawing((g) => { D.poly(g, [[-tw * 0.9, 0], [tw * 0.9, 0], [tw * 0.45, h * 0.5], [-tw * 0.45, h * 0.5]]); for (const [x, y, q] of L) D.ell(g, x, y, q, q); }, { w: w * 1.25, h: h * 1.08, name: 'crown' + seed, res: 60 });
  const paint = (P) => { const { r } = P; P.gradient(P2.shade(leaf, 0.08), P2.shade(leaf, -0.18), 0.6); P.felt(0.9);
    [L.slice(0, 5), L.slice(5)].forEach((A, i) => P.layer((g) => { g.fillStyle = P2.shade(leaf, 0.05 * i); for (const [x, y, q] of A) { g.beginPath(); g.arc(x, y, q * 0.86, 0, 7); g.fill(); } }, leaf, { lip: 0.7, depth: 0.8 }));
    P.layer((g) => { fillLimb(g, 0, -0.1, 0, h * 0.3, 0, h * 0.62, tw * 2, tw * 0.8); for (const s of [-1, 1]) fillLimb(g, 0, h * 0.4, s * w * 0.12, h * 0.52, s * w * 0.27, h * 0.66, tw * 0.9, tw * 0.3); }, C.bark, { lip: 0.8 });
    const lv = []; for (let k = 0; k < 30; k++) { const a = k * 2.4, q = Math.sqrt((k + 0.5) / 30); lv.push([Math.cos(a) * w * 0.42 * q, h * 0.68 + Math.sin(a) * h * 0.28 * q, -Math.PI / 2 + (r() - 0.5) * 1.6]); }
    P.layer((g) => lv.forEach(([x, y, a], i) => { g.fillStyle = i % 4 === 0 ? P2.shade(leaf, -0.3) : i % 5 === 0 ? C.gold : light; fillLeaf(g, x, y, w * 0.14, a, fat); }), light, { lip: 0.7, depth: 0.8 });
    P.draw((g) => { g.lineWidth = w * 0.006; g.strokeStyle = P2.rgba(P2.shade(leaf, -0.5), 0.5); for (const [x, y, a] of lv) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * w * 0.12, y + Math.sin(a) * w * 0.12); g.stroke(); } });
    if (hoa) P.layer((g) => { for (let k = 0; k < 11; k++) { const a = k * 2.4 + 1, q = Math.sqrt((k + 0.5) / 11), x = Math.cos(a) * w * 0.4 * q, y = h * 0.67 + Math.sin(a) * h * 0.26 * q; g.fillStyle = k % 3 ? hoa : C.cream; for (let j = 0; j < 5; j++) { const t = j * 1.2566 + k; g.beginPath(); g.arc(x + Math.cos(t) * w * 0.028, y + Math.sin(t) * w * 0.028, w * 0.024, 0, 7); g.fill(); } g.fillStyle = C.gold; g.beginPath(); g.arc(x, y, w * 0.014, 0, 7); g.fill(); } }, hoa, { lip: 0.6, depth: 0.7 });
    P.innerShade(P2.shade(leaf, -0.55), { alpha: 0.3, blurPx: 10 }); };
  return [pts, paint];
}
// BANANA: a pseudo-stem and 6 broad arching leaves with a torn midrib (shade crop between the durians)
function bananaPiece(seed, h = 6.5) {
  const r0 = P2.rng(seed), lv = [];
  for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1; lv.push({ a: Math.PI / 2 + s * (0.35 + (i >> 1) * 0.38 + r0() * 0.12), L: h * (0.5 - (i >> 1) * 0.06) }); }
  const base = h * 0.42, pts = P2.fromDrawing((g) => { D.rect(g, -0.22, 0, 0.44, base + 0.4, 0.1); for (const q of lv) fillLeaf(g, 0, base, q.L, q.a, 0.32); }, { w: h * 1.1, h: h * 0.98, name: 'banana', res: 60 });
  const paint = (P) => {
    P.gradient(P2.shade(C.banana, 0.08), C.bananaD, 0.5); P.felt(0.8);
    P.layer((g) => { g.fillStyle = '#9b8a52'; g.fillRect(-0.22, 0, 0.44, base + 0.3); }, '#9b8a52', { lip: 0.6 });
    lv.forEach((q, i) => P.layer((g) => { g.fillStyle = P2.shade(i % 2 ? C.banana : C.bananaD, 0.05 * (i >> 1)); fillLeaf(g, 0, base, q.L * 0.96, q.a, 0.28); }, C.banana, { lip: 0.7 }));
    P.draw((g) => { g.lineCap = 'round'; for (const q of lv) { g.strokeStyle = P2.rgba(C.cream, 0.7); g.lineWidth = 0.08; g.beginPath(); g.moveTo(0, base); g.lineTo(Math.cos(q.a) * q.L * 0.9, base + Math.sin(q.a) * q.L * 0.9); g.stroke();
      g.strokeStyle = P2.rgba(P2.shade(C.bananaD, -0.3), 0.45); g.lineWidth = 0.05; for (let t = 0.25; t < 0.9; t += 0.13) { const cx = Math.cos(q.a) * q.L * t, cy = base + Math.sin(q.a) * q.L * t, n = q.a + 1.3; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(n) * q.L * 0.1, cy + Math.sin(n) * q.L * 0.1); g.stroke(); } } });
    P.innerShade(P2.shade(C.bananaD, -0.5), { alpha: 0.3, blurPx: 8 });
  };
  return [pts, paint];
}
// low dressing
const bushPaint = (col, flowers) => (P) => {
  const r = P.r, { box } = P; P.gradient(P2.shade(col, 0.1), P2.shade(col, -0.12), 0.5); P.felt(0.8);
  P.layer((g) => { for (let k = 0; k < 14; k++) { g.fillStyle = k % 3 ? P2.shade(col, 0.16) : P2.shade(col, -0.18); fillLeaf(g, box.x0 + r() * box.w, box.y0 + r() * box.h * 0.8, box.w * 0.18, Math.PI / 2 + (r() - 0.5) * 1.6, 0.4); } }, col, { lip: 0.7, depth: 0.7 });
  if (flowers) P.layer((g) => { for (let k = 0; k < 6; k++) { const x = box.x0 + box.w * (0.15 + r() * 0.7), y = box.y0 + box.h * (0.3 + r() * 0.55); g.fillStyle = k % 2 ? flowers : C.cream; for (let q = 0; q < 5; q++) { const t = q / 5 * 6.283; g.beginPath(); g.arc(x + Math.cos(t) * box.w * 0.035, y + Math.sin(t) * box.w * 0.035, box.w * 0.028, 0, 7); g.fill(); } } }, C.cream, { lip: 0.6, depth: 0.6 });
  P.innerShade(P2.shade(col, -0.55), { alpha: 0.35, blurPx: 8 });
};
const rockPaint = (P) => { P.gradient(P2.shade(C.rock, 0.14), P2.shade(C.rock, -0.12), 0.4); P.felt(0.6);
  P.layer((g) => { const { box } = P; g.fillStyle = P2.shade(C.rock, -0.2); g.beginPath(); g.moveTo(box.x0 + box.w * 0.55, box.y0); g.lineTo(box.x1, box.y0); g.lineTo(box.x1, box.y1 * 0.6); g.lineTo(box.x0 + box.w * 0.6, box.y1); g.closePath(); g.fill(); }, C.rock, { lip: 0.6 });
  P.marks('dot', { color: P2.shade(C.rock, -0.45), alpha: 0.5, size: 0.04, density: 0.5 }); P.innerShade(P2.shade(C.rock, -0.6), { alpha: 0.35, blurPx: 6 }); };
// DURIAN TREE: a tiered, slightly conical crown (durian's near-horizontal limbs), leaves with bronze undersides, spiky
// fruit hanging on short stalks along the lower tiers (some below the crown edge: part of the cut).
function durianGeom(r, { w = 8, h = 11, fruit = 6 } = {}) {
  const tiers = [];
  for (let i = 0; i < 4; i++) tiers.push({ cx: (r() - 0.5) * 0.06 * w, cy: h * (0.4 + i * 0.15), rx: w / 2 * (1 - i * 0.17) * (0.93 + r() * 0.08), ry: h * (0.12 + r() * 0.015) });
  tiers.push({ cx: (r() - 0.5) * 0.05 * w, cy: h * 0.89, rx: w * 0.2, ry: h * 0.1 });
  const fr = [], fw = 0.06 * w;
  for (let k = 0, guard = 0; k < fruit && guard < 200; guard++) {
    const t = tiers[Math.floor(r() * 3)], s = (r() < 0.5 ? -1 : 1) * (0.2 + r() * 0.6);
    const x = t.cx + s * t.rx, y = t.cy - t.ry * (0.55 + r() * 0.4) * Math.sqrt(1 - s * s * 0.6);
    if (fr.some((f) => Math.hypot(f.x - x, f.y - y) < fw * 2.6)) continue;
    fr.push({ x, y, rx: fw * (0.9 + r() * 0.2), ry: fw * (1.15 + r() * 0.2) }); k++;
  }
  return { w, h, tiers, fr, trunkW: 0.1 * w };
}
const durianCut = (G, name) => P2.fromDrawing((g) => {
  D.rect(g, -G.trunkW / 2, 0, G.trunkW, G.h * 0.5, 0.05);
  for (const t of G.tiers) D.ell(g, t.cx, t.cy, t.rx, t.ry);
  for (const f of G.fr) { D.rect(g, f.x - 0.05, f.y, 0.1, f.ry * 1.6); D.ell(g, f.x, f.y, f.rx, f.ry); }
}, { w: G.w * 1.05, h: G.h * 1.02, name, res: 60 });
const paintDurian = (G, { blossom = 0 } = {}) => (P) => {
  const { r } = P;
  P.gradient(P2.shade(V.leaf, 0.1), P2.shade(V.leafD, -0.05), 0.6); P.felt(0.9);
  // tiers as stacked cut layers, back (top) to front (bottom), each a step lighter toward the front
  for (let i = G.tiers.length - 1; i >= 0; i--) { const t = G.tiers[i];
    P.layer((g) => { g.fillStyle = P2.shade(i % 2 ? V.leafD : V.leaf, 0.04 * (3 - i)); g.beginPath(); g.ellipse(t.cx, t.cy, t.rx * 0.97, t.ry * 0.94, 0, 0, 7); g.fill(); }, V.leaf, { lip: 0.7, depth: 0.8 }); }
  // trunk + near-horizontal limbs under each tier
  P.layer((g) => {
    fillLimb(g, 0, -0.1, 0.02 * G.w, G.h * 0.3, 0, G.h * 0.78, G.trunkW, G.trunkW * 0.35);
    G.tiers.slice(0, 3).forEach((t, i) => { for (const s of [-1, 1]) { const y0 = t.cy - t.ry * 0.35; fillLimb(g, 0, y0 - 0.2, s * t.rx * 0.35, y0 - t.ry * 0.15, s * t.rx * 0.78, y0 + t.ry * 0.1 * r(), G.trunkW * (0.42 - i * 0.07), G.trunkW * 0.12); } });
  }, V.bark, { lip: 0.8 });
  // leaves: green ovals with bronze undersides showing (the durian's own accent), at the tier rims and spread inside
  const leaves = [], L = G.w * 0.12;
  for (const t of G.tiers) { const n = Math.round(t.rx / L * 3.4);
    for (let k = 0; k < n; k++) { const a = Math.PI * (0.05 + 0.9 * k / Math.max(1, n - 1)) + (r() - 0.5) * 0.25, rr = 0.7 + r() * 0.22;
      leaves.push({ x: t.cx + Math.cos(a) * t.rx * rr, y: t.cy + Math.sin(a) * t.ry * rr * 0.9 - t.ry * 0.15, a: a - Math.PI / 2 + (r() - 0.5) * 0.9 + (Math.cos(a) > 0 ? -0.6 : 0.6), L: L * (0.85 + r() * 0.3) }); } }
  const tones = [V.leafL, V.bronze, P2.shade(V.leafD, -0.15)], tone = (i) => (i % 10 < 5 ? 0 : i % 10 < 8 ? 1 : 2);
  P.layer((g) => leaves.forEach((q, i) => { g.fillStyle = tones[tone(i)]; fillLeaf(g, q.x, q.y, q.L, q.a, 0.36); }), V.leafL, { lip: 0.7, depth: 0.8 });
  P.draw((g) => { g.lineWidth = L * 0.04; g.lineCap = 'round'; leaves.forEach((q, i) => { const c = Math.cos(q.a), s = Math.sin(q.a); g.strokeStyle = P2.rgba(P2.shade(tones[tone(i)], -0.35), 0.5); g.beginPath(); g.moveTo(q.x + c * q.L * 0.15, q.y + s * q.L * 0.15); g.lineTo(q.x + c * q.L * 0.8, q.y + s * q.L * 0.8); g.stroke(); }); });
  // cream blossom clusters (a few, on trees still flowering)
  if (blossom) P.layer((g) => { g.fillStyle = V.cream; for (let i = 0; i < blossom; i++) { const q = leaves[Math.floor(r() * leaves.length)]; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(q.x + (r() - 0.5) * L * 0.5, q.y + (r() - 0.5) * L * 0.5, L * 0.09, 0, 7); g.fill(); } } }, V.cream, { lip: 0.6, depth: 0.6 });
  // fruit: stalk, a yellow-green body, rows of dark spikes, a pale highlight on the lit side
  P.layer((g) => { g.fillStyle = V.bark; for (const f of G.fr) g.fillRect(f.x - 0.05, f.y, 0.1, f.ry * 1.6); }, V.bark, { lip: 0.4 });
  P.layer((g) => { for (const f of G.fr) { g.fillStyle = P2.shade(V.fruit, (r() - 0.5) * 0.1); g.beginPath(); g.ellipse(f.x, f.y, f.rx, f.ry, 0, 0, 7); g.fill(); } }, V.fruit, { lip: 0.9, depth: 1 });
  P.draw((g) => { for (const f of G.fr) {
    g.fillStyle = P2.rgba(V.fruitHi, 0.75); g.beginPath(); g.ellipse(f.x - f.rx * 0.35, f.y + f.ry * 0.3, f.rx * 0.32, f.ry * 0.4, 0.4, 0, 7); g.fill();
    g.fillStyle = P2.rgba(V.spike, 0.85); const s = f.rx * 0.16;
    for (let yy = -0.75; yy <= 0.8; yy += 0.3) for (let xx = -0.8 + (Math.round(yy * 10) % 2 ? 0.15 : 0); xx <= 0.8; xx += 0.32) {
      if (xx * xx + yy * yy > 0.75) continue; const px = f.x + xx * f.rx, py = f.y + yy * f.ry;
      g.beginPath(); g.moveTo(px - s, py - s * 0.6); g.lineTo(px + s, py - s * 0.6); g.lineTo(px, py + s); g.closePath(); g.fill(); } } });
  P.innerShade(P2.shade(V.leafD, -0.5), { alpha: 0.3, blurPx: 10 });
};
// PEPPER POST (trụ tiêu): a wooden pole wrapped in a column of vine, with red and green pepper spikes
function pepperPiece(seed, h = 6) {
  const r0 = P2.rng(seed), lobes = Array.from({ length: 7 }, (_, i) => ({ y: 0.6 + i * (h - 1.2) / 6, rx: 0.8 + r0() * 0.2, ry: 0.65 }));
  const pts = P2.fromDrawing((g) => { D.rect(g, -0.16, 0, 0.32, h); for (const l of lobes) D.ell(g, (r0() - 0.5) * 0.1, l.y, l.rx, l.ry); }, { w: 4.2, h: h + 2.2, name: 'pepper' });
  const paint = (P) => {
    const r = P.r; P.gradient(P2.shade(V.pepper, 0.1), P2.shade(V.pepper, -0.12), 0.5); P.felt(0.8);
    P.layer((g) => { g.fillStyle = V.pole; g.fillRect(-0.16, h - 0.8, 0.32, 1); }, V.pole, { lip: 0.5 });
    P.layer((g) => { for (let k = 0; k < 26; k++) { g.fillStyle = k % 3 ? '#5f8a4a' : '#7ea05a'; fillLeaf(g, (r() - 0.5) * 1.2, 0.4 + r() * (h - 1.2), 0.55, r() * 6.28, 0.5); } }, '#5f8a4a', { lip: 0.6, depth: 0.6 });
    P.layer((g) => { for (let k = 0; k < 9; k++) { const x = (r() - 0.5) * 1.1, y = 0.6 + r() * (h - 1.6); g.fillStyle = k % 3 ? V.berry : '#e0a03a'; for (let q = 0; q < 5; q++) { g.beginPath(); g.arc(x + (r() - 0.5) * 0.08, y - q * 0.11, 0.075, 0, 7); g.fill(); } } }, V.berry, { lip: 0.5, depth: 0.5 });
    P.innerShade(P2.shade(V.pepper, -0.5), { alpha: 0.3, blurPx: 6 });
  };
  return [pts, paint];
}
const K = {
  bush: (r) => { const w = 3.2 + r() * 1.4; return [P2.roughen(P2.shape.mound(r, { w, h: w * 0.55, lobes: 7, depth: 0.18 }), r), bushPaint(r() < 0.5 ? '#4f8f6c' : '#6d9c62', r() < 0.65 ? (r() < 0.5 ? C.pink : '#e8b83e') : null)]; },
  tuft: (r) => [P2.shape.mound(r, { w: 2.6, h: 1.9, lobes: 7, depth: 0.42 }), bushPaint('#86a06a', null)],
  rock: (r) => { const w = 2.2 + r() * 1.3; return [P2.roughen(P2.shape.mound(r, { w, h: w * 0.55, lobes: 4, depth: 0.1 }), r), rockPaint]; },
  bocau: () => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#c96a4a'); D.rect(g, -0.1, 0, 0.06, 0.35); D.rect(g, 0.08, 0, 0.06, 0.35); g.fillStyle = ink('#f3eee2'); D.poly(g, [[-0.3, 0.5], [-0.85, 0.5], [-0.8, 0.72], [-0.2, 0.75]]); D.ell(g, 0, 0.55, 0.45, 0.28); D.ell(g, 0.36, 0.82, 0.17, 0.18);
    g.fillStyle = ink('#c96a4a'); D.poly(g, [[0.5, 0.86], [0.66, 0.8], [0.5, 0.76]]); g.fillStyle = ink('#b9c0c4', 'print'); D.ell(g, -0.12, 0.57, 0.26, 0.13); g.fillStyle = ink('#2a1608', 'print'); D.ell(g, 0.4, 0.86, 0.035, 0.035); }, { w: 1.9, h: 1.2, name: 'bo cau' }),
  // hoa sen đứng trên cuống
  sen: (r) => { const h = 1.5 + r() * 0.9, mau = r() < 0.5 ? '#fbf3e6' : C.pink; return P2.drawnPiece((g, ink) => { g.fillStyle = ink('#5c8c56'); D.rect(g, -0.09, 0, 0.18, h);
    g.fillStyle = ink(P2.shade(mau, -0.08)); for (const a of [0.45, 1.0, 2.14, 2.69]) fillLeaf(g, 0, h - 0.1, 1.25, a, 0.4); g.fillStyle = ink(mau); for (const a of [0.8, 2.34, 1.57]) fillLeaf(g, 0, h - 0.1, 1.3, a, 0.46);
    g.fillStyle = ink(P2.shade(C.pink, -0.1), 'print'); for (const a of [0.8, 2.34, 1.57]) fillLeaf(g, Math.cos(a) * 0.85, h - 0.1 + Math.sin(a) * 0.85, 0.42, a, 0.3); }, { w: 2.8, h: h + 1.4, name: 'sen' }); },
  jar: () => P2.drawnPiece((g, ink) => { g.fillStyle = ink(V.jar); D.ell(g, 0, 0.75, 0.75, 0.72); D.rect(g, -0.5, 0, 1.0, 0.5, 0.2); g.fillStyle = ink(P2.shade(V.jar, -0.2)); D.rect(g, -0.45, 1.3, 0.9, 0.22, 0.08);
    g.fillStyle = ink('#e8c27a', 'print'); D.rect(g, -0.7, 0.8, 1.4, 0.07); D.rect(g, -0.66, 0.58, 1.32, 0.05); g.fillStyle = ink('#c8452d', 'print'); for (let k = -2; k <= 2; k++) D.ell(g, k * 0.26, 0.69, 0.05, 0.05); }, { w: 1.7, h: 1.6, name: 'jar' }),
  basket: () => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(V.fruit); for (const [x, y] of [[-0.55, 1.15], [0.05, 1.3], [0.6, 1.12], [-0.25, 1.45], [0.35, 1.5]]) D.ell(g, x, y, 0.38, 0.42);
    g.fillStyle = ink(V.spike, 'print'); for (const [x, y] of [[-0.55, 1.15], [0.05, 1.3], [0.6, 1.12], [-0.25, 1.45], [0.35, 1.5]]) for (let a = 0; a < 6; a++) D.ell(g, x + Math.cos(a) * 0.2, y + Math.sin(a) * 0.24, 0.045, 0.045);
    g.fillStyle = ink(V.bamboo); D.poly(g, [[-1.1, 1.2], [1.1, 1.2], [0.8, 0], [-0.8, 0]]);
    g.fillStyle = ink('#a77e3e', 'print'); for (let k = 0; k < 4; k++) D.rect(g, -1.0 + k * 0.05, 0.18 + k * 0.26, 2.0 - k * 0.1 * 0 - 0.1 * (3 - k) * 0.6, 0.07); g.fillStyle = ink('#8a6230', 'print'); D.rect(g, -1.12, 1.12, 2.24, 0.12, 0.05);
  }, { w: 2.4, h: 2.0, name: 'basket' }),
  pile: () => P2.drawnPiece((g, ink) => {
    const F = [[-1.0, 0.42], [-0.2, 0.45], [0.65, 0.42], [-0.6, 1.05], [0.25, 1.08]];
    for (const [x, y] of F) { g.fillStyle = ink(P2.shade(V.fruit, (x * 7 % 1) * 0.1)); D.ell(g, x, y, 0.42, 0.45); }
    g.fillStyle = ink(V.spike, 'print'); for (const [x, y] of F) for (let a = 0; a < 7; a++) D.ell(g, x + Math.cos(a * 0.9) * 0.22, y + Math.sin(a * 0.9) * 0.25, 0.05, 0.05);
    g.fillStyle = ink(V.bark, 'print'); for (const [x, y] of F) D.rect(g, x - 0.04, y + 0.38, 0.08, 0.14);
  }, { w: 4.4, h: 2.6, name: 'durian pile' }),
  hen: (r) => { const col = r() < 0.5 ? V.hen : '#e3cfa6'; return P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#c98a2a'); D.rect(g, -0.12, 0, 0.06, 0.35); D.rect(g, 0.08, 0, 0.06, 0.35);
    g.fillStyle = ink(P2.shade(col, -0.25)); D.poly(g, [[-0.4, 0.55], [-0.75, 1.05], [-0.55, 0.5]]);
    g.fillStyle = ink(col); D.ell(g, -0.05, 0.6, 0.5, 0.34); D.ell(g, 0.38, 0.9, 0.18, 0.2);
    g.fillStyle = ink('#c8302a'); D.ell(g, 0.38, 1.1, 0.1, 0.07); g.fillStyle = ink('#e0a030'); D.poly(g, [[0.54, 0.92], [0.68, 0.88], [0.54, 0.84]]);
    g.fillStyle = ink(P2.shade(col, -0.3), 'print'); D.ell(g, -0.1, 0.62, 0.25, 0.14); g.fillStyle = ink('#2a1608', 'print'); D.ell(g, 0.42, 0.94, 0.035, 0.035);
  }, { w: 1.6, h: 1.3, name: 'hen' }); },
  fence: () => P2.drawnPiece((g, ink) => { g.fillStyle = ink(V.bamboo); for (let k = 0; k < 7; k++) D.rect(g, -2.4 + k * 0.78, 0, 0.26, 1.6 + (k % 2) * 0.2, 0.12); g.fillStyle = ink('#a77e3e'); D.rect(g, -2.5, 0.5, 5.2, 0.16); D.rect(g, -2.5, 1.15, 5.2, 0.16); }, { w: 5.4, h: 1.9, name: 'fence' }),
};

const sotLa = () => P2.drawnPiece((g, ink) => { const r = P2.rng(5);
  for (let k = 0; k < 13; k++) { g.fillStyle = ink(['#8a5230', '#b5722f', '#6f4326', '#9a8a3e'][k % 4]); fillLeaf(g, -0.8 + r() * 1.6, 0.95 + r() * 0.35, 0.95, Math.PI * (0.18 + r() * 0.64), 0.4); }
  g.fillStyle = ink(V.bamboo); D.poly(g, [[-1.1, 1.2], [1.1, 1.2], [0.8, 0], [-0.8, 0]]);
  g.fillStyle = ink('#a77e3e', 'print'); for (let k = 0; k < 4; k++) D.rect(g, -0.86 - k * 0.05, 0.18 + k * 0.26, 1.72 + k * 0.1, 0.07); g.fillStyle = ink('#8a6230', 'print'); D.rect(g, -1.12, 1.12, 2.24, 0.12, 0.05); }, { w: 3.4, h: 2.6, name: 'sot la benh' });
const chau = (r) => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#5c8c56'); for (const [x, y, a] of [[-0.5, 1.2, 2.2], [0.5, 1.2, 0.9], [-0.1, 1.3, 1.9], [0.2, 1.3, 1.2]]) fillLeaf(g, x * 0.6, y - 0.2, 1.3, a, 0.6); g.fillStyle = ink(r() < 0.5 ? C.pink : '#fbf3e6'); for (const a of [0.7, 2.44, 1.1, 2.0, 1.57]) fillLeaf(g, 0, 1.9, 1.1, a, 0.44); g.fillStyle = ink('#5c8c56'); D.rect(g, -0.08, 1, 0.16, 1);
  g.fillStyle = ink('#3f7285'); D.poly(g, [[-0.95, 1.2], [0.95, 1.2], [0.66, 0], [-0.66, 0]]); D.rect(g, -1.08, 1.05, 2.16, 0.3, 0.1); g.fillStyle = ink('#e9dfc6', 'print'); D.rect(g, -0.85, 0.78, 1.7, 0.09); for (let k = -2; k <= 2; k++) D.ell(g, k * 0.3, 0.5, 0.08, 0.1); }, { w: 3.4, h: 3.3, name: 'chau sen' });
const den = () => P2.drawnPiece((g, ink) => { g.fillStyle = ink(C.wood); D.rect(g, -0.1, 0, 0.2, 3.2); D.rect(g, -0.1, 3.0, 1.1, 0.16); D.rect(g, -0.4, 0, 0.8, 0.22); g.fillStyle = ink(C.red); D.ell(g, 0.8, 2.3, 0.46, 0.55); g.fillStyle = ink(C.gold); D.rect(g, 0.6, 2.75, 0.4, 0.32); D.rect(g, 0.6, 1.64, 0.4, 0.14); D.rect(g, 0.74, 1.2, 0.12, 0.5); g.fillStyle = ink('#e98a5a', 'print'); D.ell(g, 0.8, 2.3, 0.2, 0.52); }, { w: 3, h: 3.4, name: 'den' });
const lua = () => P2.drawnPiece((g, ink) => { g.fillStyle = ink(C.bark); D.poly(g, [[-1.2, 0.05], [-1.05, 0.45], [1.0, 0.4], [1.1, 0]]); g.fillStyle = ink('#d9582f'); for (const [x, L, a] of [[-0.45, 1.5, 1.8], [0.45, 1.6, 1.35], [0, 2.3, 1.57]]) fillLeaf(g, x, 0.3, L, a, 0.44); g.fillStyle = ink('#f3ac3c', 'print'); for (const [x, L, a] of [[-0.35, 1.0, 1.75], [0.35, 1.05, 1.4], [0, 1.6, 1.57]]) fillLeaf(g, x, 0.35, L, a, 0.4); g.fillStyle = ink('#ffe59a', 'print'); fillLeaf(g, 0, 0.35, 0.9, 1.57, 0.4); g.fillStyle = ink('#8a5a3a', 'print'); D.rect(g, -1.0, 0.14, 2.0, 0.08); }, { w: 2.8, h: 2.8, name: 'lua' });
// ==== người: kieu nam | nu | aodai | anh | ba | me | baCu ; tay xuoi | chap | sach | dan | vay | qua | dat | trai | keo | phun ====
const nguoiCard = ({ kieu = 'nam', tay = 'xuoi', dau = 0.46, ao = C.lam, quan = C.navy, toc = C.hair, seed = 1, yT = 1.55, yP = 1.55, non = false, phuHieu = false } = {}) => P2.drawnPiece((g, ink) => {
  const dai = kieu === 'aodai', ny = 2.5, hy = ny + dau * 0.95, aoD = P2.shade(ao, -0.18);
  if (tay === 'phun') { g.fillStyle = ink('#3f7f9a'); D.rect(g, -0.66, 1.5, 1.32, 1.25, 0.2); }
  g.fillStyle = ink(kieu === 'nam' || kieu === 'nu' ? '#f1ece0' : '#5a3a28'); D.rect(g, -0.4, 0, 0.36, 0.2, 0.08); D.rect(g, 0.04, 0, 0.36, 0.2, 0.08);
  if (kieu === 'nam' || kieu === 'nu') { g.fillStyle = ink(C.skin); D.rect(g, -0.33, 0.15, 0.25, 0.8); D.rect(g, 0.08, 0.15, 0.25, 0.8); }
  g.fillStyle = ink(dai || kieu === 'baCu' ? C.cream : quan);
  if (kieu === 'nu') D.poly(g, [[-0.42, 1.4], [0.42, 1.4], [0.66, 0.62], [-0.66, 0.62]]); else if (kieu === 'nam') { D.rect(g, -0.45, 0.72, 0.42, 0.75, 0.06); D.rect(g, 0.03, 0.72, 0.42, 0.75, 0.06); } else { D.rect(g, -0.38, 0.14, 0.34, 1.4, 0.06); D.rect(g, 0.04, 0.14, 0.34, 1.4, 0.06); }
  if (dai || kieu === 'me') { g.fillStyle = ink(toc); D.rect(g, -dau * 1.28, ny - 0.3, dau * 2.56, 1.0, 0.3); }
  if (kieu === 'nu') { g.fillStyle = ink(toc); D.ell(g, -dau * 1.12, hy - 0.12, 0.2, 0.28); D.ell(g, dau * 1.12, hy - 0.12, 0.2, 0.28); }
  g.fillStyle = ink(ao); D.rect(g, -0.52, 1.3, 1.04, 1.2, 0.2); if (dai || kieu === 'baCu') D.poly(g, [[-0.46, 1.6], [0.46, 1.6], [0.6, 0.42], [-0.6, 0.42]]);
  g.fillStyle = ink(C.skin); D.rect(g, -0.12, 2.4, 0.24, 0.25);
  const canh = (s, x, y) => { g.fillStyle = ink(C.skin); fillLimb(g, s * 0.48, 2.28, (s * 0.7 + x) / 2, (2.1 + y) / 2, x, y, 0.22, 0.2); D.ell(g, x, y, 0.14, 0.14); const mx = s * 0.46 + (x - s * 0.46) * 0.48, my = 2.3 + (y - 2.3) * 0.48; g.fillStyle = ink(aoD); fillLimb(g, s * 0.42, 2.3, (s * 0.46 + mx) / 2 + s * 0.04, (2.3 + my) / 2, mx, my, 0.36, 0.34); };
  if (tay === 'vay') { canh(-1, -0.78, 1.35); canh(1, 1.15, 3.05); } else if (tay === 'dat') { canh(-1, yT < 1.4 ? -0.78 : -1.15, yT); canh(1, yP < 1.4 ? 0.78 : 1.15, yP); } else if (tay === 'xuoi') { canh(-1, -0.78, 1.35); canh(1, 0.78, 1.35); }
  // cổ áo, nút, huy hiệu nhỏ trên ngực trái
  g.fillStyle = ink(P2.shade(ao, 0.22), 'print'); D.poly(g, [[-0.3, 2.5], [0, 2.18], [0.3, 2.5]]); g.fillStyle = ink(C.skin, 'print'); D.poly(g, [[-0.14, 2.55], [0, 2.3], [0.14, 2.55]]);
  g.fillStyle = ink(P2.shade(ao, -0.35), 'print'); D.rect(g, -0.02, 1.4, 0.04, 0.78); for (const y of [1.55, 1.85, 2.12]) D.ell(g, 0, y, 0.045, 0.045);
  if (phuHieu) { g.fillStyle = ink(C.cream, 'print'); D.ell(g, 0.27, 2.02, 0.13, 0.13); g.fillStyle = ink(C.green, 'print'); D.ell(g, 0.27, 2.02, 0.1, 0.1); g.fillStyle = ink('#ffffff', 'print'); D.ell(g, 0.27, 2.02, 0.045, 0.06); }
  // đầu
  g.fillStyle = ink(C.skin); D.ell(g, 0, hy, dau, dau); D.ell(g, -dau, hy - 0.03, 0.1, 0.12); D.ell(g, dau, hy - 0.03, 0.1, 0.12);
  g.fillStyle = ink(toc); D.poly(g, Array.from({ length: 21 }, (_, i) => { const a = Math.PI * i / 20; return [Math.cos(a) * dau * 1.07, hy + 0.06 + Math.sin(a) * dau * 1.07]; }).concat(kieu === 'nu' ? [[-dau * 0.8, hy + dau * 0.25], [dau * 0.8, hy + dau * 0.25]] : [[-dau * 0.7, hy + dau * 0.42], [dau * 0.15, hy + dau * 0.5], [dau * 0.75, hy + dau * 0.3]]));
  if (kieu === 'baCu') D.ell(g, 0, hy + dau * 1.1, 0.22, 0.2);
  if (non) { const y = hy + dau * 0.3; g.fillStyle = ink(V.hat); D.poly(g, [[-0.98, y], [0.98, y], [0.05, y + 0.7], [-0.05, y + 0.7]]); g.fillStyle = ink('#c8a660', 'print'); for (let k = 1; k < 4; k++) D.rect(g, -0.95 + k * 0.22, y + k * 0.155, 1.9 - k * 0.44, 0.03); g.fillStyle = ink('#b8452d', 'print'); D.rect(g, -0.6, y + 0.02, 1.2, 0.05); }
  g.fillStyle = ink('#2a1608', 'print'); D.ell(g, -dau * 0.36, hy - 0.04, 0.05, 0.065); D.ell(g, dau * 0.36, hy - 0.04, 0.05, 0.065);
  g.fillStyle = ink('#e2957c', 'print'); D.ell(g, -dau * 0.6, hy - 0.17, 0.08, 0.05); D.ell(g, dau * 0.6, hy - 0.17, 0.08, 0.05);
  g.fillStyle = ink('#9a4a30', 'print'); D.poly(g, [[-0.12, hy - 0.18], [-0.06, hy - 0.235], [0.06, hy - 0.235], [0.12, hy - 0.18], [0.05, hy - 0.205], [-0.05, hy - 0.205]]);
  if (tay === 'chap') { canh(-1, -0.06, 1.95); canh(1, 0.06, 1.95); g.fillStyle = ink(P2.shade(C.skin, 0.06)); fillLeaf(g, 0, 1.75, 0.62, Math.PI / 2, 0.34); }
  if (tay === 'sach') { canh(-1, -0.52, 1.5); canh(1, 0.52, 1.5); g.fillStyle = ink(['#a33f30', '#2f6b58', '#b5803a'][seed % 3]); D.poly(g, [[-0.66, 1.34], [0, 1.24], [0.66, 1.34], [0.66, 2.0], [0, 1.9], [-0.66, 2.0]]); g.fillStyle = ink('#fbf3df', 'print'); D.poly(g, [[-0.58, 1.46], [-0.04, 1.36], [-0.04, 1.88], [-0.58, 1.97]]); D.poly(g, [[0.58, 1.46], [0.04, 1.36], [0.04, 1.88], [0.58, 1.97]]);
    g.fillStyle = ink('#a8977c', 'print'); for (let k = 0; k < 3; k++) for (const s of [-1, 1]) D.rect(g, s * 0.31 - 0.19, 1.53 + k * 0.12, 0.38, 0.035); }
  if (tay === 'qua') { canh(-1, -0.6, 1.5); canh(1, 0.6, 1.5); g.fillStyle = ink(C.red); D.rect(g, -0.62, 1.22, 1.24, 0.85, 0.05); g.fillStyle = ink(C.gold, 'print'); D.rect(g, -0.1, 1.22, 0.2, 0.85); D.rect(g, -0.62, 1.58, 1.24, 0.16); g.fillStyle = ink(C.gold); D.ell(g, -0.17, 2.14, 0.18, 0.11); D.ell(g, 0.17, 2.14, 0.18, 0.11); }
  if (tay === 'dan') { g.fillStyle = ink('#5a3826'); fillLimb(g, 0, 1.6, 0.7, 1.95, 1.4, 2.3, 0.17, 0.17); D.rect(g, 1.3, 2.18, 0.35, 0.28, 0.06); g.fillStyle = ink('#c98540'); D.ell(g, -0.35, 1.45, 0.52, 0.46); D.ell(g, 0.12, 1.66, 0.37, 0.34); g.fillStyle = ink('#4a2c1c', 'print'); D.ell(g, 0.0, 1.6, 0.15, 0.15); g.fillStyle = ink('#f2e3bf', 'print'); fillLimb(g, -0.55, 1.37, 0.4, 1.83, 1.35, 2.28, 0.03, 0.03); canh(-1, -0.2, 1.55); canh(1, 1.0, 2.1); }
  if (tay === 'trai') { canh(-1, -0.4, 1.55); canh(1, 0.4, 1.55); g.fillStyle = ink(V.fruit); D.ell(g, 0, 1.72, 0.42, 0.46); g.fillStyle = ink(V.spike, 'print'); for (let a = 0; a < 9; a++) { const q = a < 6 ? 0.23 : 0.08; D.ell(g, Math.cos(a * 1.05) * q, 1.72 + Math.sin(a * 1.05) * q * 1.15, 0.045, 0.045); } }
  if (tay === 'keo') { canh(1, 0.78, 1.35); canh(-1, -1.18, 2.14); g.fillStyle = ink('#b8402c'); D.poly(g, [[-1.15, 2.02], [-1.22, 2.2], [-1.62, 2.34], [-1.6, 2.2]]); D.poly(g, [[-1.15, 2.26], [-1.2, 2.08], [-1.62, 2.22], [-1.6, 2.38]]); g.fillStyle = ink('#8d979a'); D.poly(g, [[-1.56, 2.2], [-1.56, 2.4], [-2.2, 2.66], [-2.24, 2.54]]); D.poly(g, [[-1.56, 2.18], [-1.56, 2.36], [-2.26, 2.32], [-2.24, 2.2]]); }
  if (tay === 'phun') { canh(1, 0.78, 1.35); g.fillStyle = ink('#d9b24a'); D.poly(g, [[-0.9, 1.72], [-0.86, 1.86], [-2.5, 2.98], [-2.6, 2.86]]); g.fillStyle = ink('#4a5a60'); D.ell(g, -2.55, 2.92, 0.16, 0.14); canh(-1, -1.16, 2.0); g.fillStyle = ink('#e8dcc0', 'print'); D.rect(g, -0.36, 1.45, 0.08, 1.0); D.rect(g, 0.28, 1.45, 0.08, 1.0); }
}, { w: ['keo', 'phun'].includes(tay) ? 5.8 : 3.6, h: 4.2, name: 'nguoi ' + kieu + tay });
const nguoiBen = ({ kieu = 'nam', dau = 0.46, ao = C.lam, quan = C.navy, toc = C.hair } = {}) => P2.drawnPiece((g, ink) => { const hy = 2.5 + dau * 0.95; g.fillStyle = ink(kieu === 'aodai' ? C.cream : quan); D.rect(g, -0.2, 0, 0.4, 1.5, 0.08); g.fillStyle = ink(P2.shade(ao, -0.1)); D.rect(g, -0.3, 1.3, 0.6, 1.25, 0.2); g.fillStyle = ink(C.skin); D.ell(g, 0, hy, dau * 0.8, dau * 0.95); g.fillStyle = ink(toc); D.ell(g, -0.06, hy + 0.1, dau * 0.85, dau * 0.9); }, { w: 2, h: 4, name: 'ben' });

const nguoi = (o, x, z, scale = 1.2, yaw = null) => { o = { dau: ['nam', 'nu'].includes(o.kieu ?? 'nam') ? 0.46 : 0.38, ...o }; const [p, q] = nguoiCard(o), [pts, paint] = nguoiBen(o); return popup(p, q, { x, z, cross: 'half', second: { pts, paint }, scale, yaw: yaw ?? (rnd() - 0.5) * 0.2, effects: 1 }); };
const nongDan = (o, x, z, scale = 1.45, yaw = 0.12) => nguoi({ kieu: 'anh', ao: '#3e5f86', quan: '#35343f', non: true, tay: 'trai', ...o }, x, z, scale, yaw);

// ==== công trình ====
const maiCong = (w, y0, h, cong = 1.1) => { const a = [], b = []; for (let i = 0; i <= 24; i++) { const u = -1 + i / 12; a.push([u * w, y0 + cong * Math.pow(Math.abs(u), 3.2)]); } for (let i = 0; i <= 10; i++) { const u = i / 10; b.push([w * (1 - 0.3 * Math.pow(u, 0.55)), y0 + cong + 0.22 + (h - cong - 0.22) * Math.pow(u, 1.5)]); } return [...a, ...b, ...b.map(([x, y]) => [-x, y]).reverse()]; };
const chua = (x0 = 0, z0 = -10.6) => { const ds = []; const tuong = (P) => { const { box } = P; P.gradient(P2.shade(C.wall, 0.06), P2.shade(C.wall, -0.08), 0.4); P.felt(0.7); P.layer((g) => { g.fillRect(box.x0, box.y0, box.w, 0.5); }, '#a89478', { lip: 0.5 });
    for (const x of [-3.9, 0, 3.9]) { if (x < box.x0 || x > box.x1) continue; P.layer((g) => { g.fillRect(x - 1.15, 0.3, 2.3, 3.3); }, C.wood, { lip: 0.8 }); P.glow((g) => { g.fillStyle = '#ffcf6e'; for (const s of [-1, 1]) g.fillRect(x + s * 0.55 - 0.38, 1.7, 0.76, 1.6); }); P.draw((g) => { g.fillStyle = P2.shade(C.wood, -0.2); for (const s of [-1, 1]) for (let k = 0; k < 4; k++) g.fillRect(x + s * 0.55 - 0.38, 1.95 + k * 0.4, 0.76, 0.07); g.fillRect(x - 0.04, 0.3, 0.08, 3.3); }); }
    P.innerShade('#6a4a20', { alpha: 0.25, blurPx: 10 }); };
  const hong = (P) => { const { box } = P, cx = (box.x0 + box.x1) / 2; P.gradient(C.wall, P2.shade(C.wall, -0.12), 0.4); P.felt(0.7); P.layer((g) => { D.ell(g, cx, 2.6, 0.9, 0.9); }, C.col, { lip: 0.7 }); P.layer((g) => { D.ell(g, cx, 2.6, 0.6, 0.6); }, C.cream, { lip: 0.5 }); P.innerShade('#6a4a20', { alpha: 0.3, blurPx: 10 }); };
  const ngoi = (P) => { const { box } = P; P.fill(C.tile); P2.scallopTiles(P, { x0: box.x0, x1: box.x1, y0: box.y0, y1: box.y1 }, { color: C.tile, rows: 7 }); P.innerShade('#5a2414', { alpha: 0.3, blurPx: 10 }); };
  const hop = (x, z, w, d, wallH, roofH, seed) => { const node = boxFold({ w, d, wallH, roofH, overhang: 0.6, paper: H.paper, seed, paints: { front: tuong, gable: hong, roof: ngoi }, print: H.cardOpts(x, z) }); const h = popup(null, null, { node, height: wallH + roofH, x, z, yaw: 0 }); H.glowing(h.group); ds.push(h); };
  hop(x0, z0 - 4.4, 13, 6.5, 4.6, 3.2, 91); hop(x0, z0 - 12.4, 10, 6, 8.2, 3.4, 92);
  const mt = P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#b3a186'); D.rect(g, -7.6, 0, 15.2, 0.5, 0.05);
    g.fillStyle = ink(C.wood); D.rect(g, -6.8, 0.4, 13.6, 4.2);
    for (const x of [-4.57, 0, 4.57]) { g.fillStyle = ink('#8a5636', 'print'); for (const s of [-1.5, -0.5, 0.5, 1.5]) D.rect(g, x + s * 0.94 - 0.42, 0.62, 0.84, 3.5, 0.05); g.fillStyle = ink('#ffd27e', 'print'); for (const s of [-1.5, -0.5, 0.5, 1.5]) D.rect(g, x + s * 0.94 - 0.3, 2.05, 0.6, 1.85, 0.04);
      g.fillStyle = ink(C.wood, 'print'); for (const s of [-1.5, -0.5, 0.5, 1.5]) { D.rect(g, x + s * 0.94 - 0.04, 2.05, 0.08, 1.85); for (let k = 1; k < 4; k++) D.rect(g, x + s * 0.94 - 0.3, 2.05 + k * 0.46, 0.6, 0.07); } }
    g.fillStyle = ink(C.col); for (const x of [-6.8, -2.35, 2.35, 6.8]) D.rect(g, x - 0.34, 0.4, 0.68, 4.6);
    g.fillStyle = ink(C.cream); for (const x of [-6.8, -2.35, 2.35, 6.8]) D.rect(g, x - 0.5, 0.4, 1.0, 0.42, 0.06);
    g.fillStyle = ink(C.wall); D.rect(g, -7.0, 4.3, 14, 0.9); D.rect(g, -4.6, 6.5, 9.2, 1.7);
    g.fillStyle = ink(C.tile); D.poly(g, maiCong(8.9, 4.9, 2.2)); D.poly(g, maiCong(6.2, 7.8, 2.1, 1.0));
    g.fillStyle = ink(C.gold); D.rect(g, -4.4, 9.72, 8.8, 0.28, 0.1); D.ell(g, 0, 10.5, 0.62, 0.62); for (const s of [-1, 1]) D.ell(g, s * 4.2, 10.1, 0.35, 0.35);
    g.fillStyle = ink(C.col, 'print'); D.ell(g, 0, 10.5, 0.42, 0.42); g.fillStyle = ink(C.gold, 'print'); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 4; fillLimb(g, -Math.cos(a) * 0.5, 10.5 - Math.sin(a) * 0.5, 0, 10.5, Math.cos(a) * 0.5, 10.5 + Math.sin(a) * 0.5, 0.07, 0.07); } D.ell(g, 0, 10.5, 0.14, 0.14);
    g.fillStyle = ink(C.tileD, 'print'); for (let x = -5.9; x <= 5.91; x += 0.59) D.rect(g, x - 0.07, 5.35, 0.14, 1.55); for (let x = -4.0; x <= 4.01; x += 0.57) D.rect(g, x - 0.07, 8.15, 0.14, 1.5);
    g.fillStyle = ink('#e08a5c', 'print'); D.rect(g, -6.1, 6.8, 12.2, 0.14); D.rect(g, -5.9, 5.28, 11.8, 0.12); D.rect(g, -4.1, 8.1, 8.2, 0.12);
    g.fillStyle = ink(C.col, 'print'); D.rect(g, -2.6, 6.98, 5.2, 0.85, 0.08); g.fillStyle = ink(C.gold, 'print'); D.rect(g, -2.45, 7.1, 4.9, 0.62, 0.06); g.fillStyle = ink(C.col, 'print'); for (const s of [-1, 1]) D.ell(g, s * 3.6, 7.35, 0.35, 0.35);
  }, { w: 18.4, h: 11.4, name: 'mat tien chua' });
  ds.unshift(popup(mt[0], mt[1], { x: x0, z: z0, yaw: 0, effects: 1 })); return ds;
};
const nhaNgoi = (x, z, yaw = -0.35) => {
  const w = 7, d = 4.8, wallH = 3.4, roofH = 2.6;
  const front = (P) => { const { box } = P; P.gradient(P2.shade(V.wall, 0.06), P2.shade(V.wall, -0.08), 0.4); P.felt(0.7);
    P.marks('dot', { color: P2.shade(V.wall, -0.25), alpha: 0.35, size: 0.03, density: 0.4 });
    P.layer((g) => { g.fillStyle = '#b89c80'; g.fillRect(box.x0, box.y0, box.w, box.h * 0.14); }, '#b89c80', { lip: 0.5 });
    P.layer((g) => { g.fillStyle = V.door; D.rect(g, -0.75, 0, 1.5, 2.3, 0.1); }, V.door, { lip: 0.8 });
    P.draw((g) => { g.fillStyle = P2.shade(V.door, -0.3); g.fillRect(-0.03, 0, 0.06, 2.3); for (const s of [-1, 1]) { g.fillRect(s * 0.38 - 0.25, 0.3, 0.5, 0.05); g.fillRect(s * 0.38 - 0.25, 1.2, 0.5, 0.05); } });
    for (const s of [-1, 1]) { const cx = s * 2.3; P.layer((g) => { g.fillStyle = V.door; g.fillRect(cx - 0.75, 1.1, 1.5, 1.4); }, V.door, { lip: 0.7 }); P.glow((g) => { g.fillStyle = V.window; g.fillRect(cx - 0.5, 1.25, 1.0, 1.1); }); P.draw((g) => { g.fillStyle = P2.shade(V.door, -0.25); g.fillRect(cx - 0.03, 1.25, 0.06, 1.1); g.fillRect(cx - 0.5, 1.78, 1.0, 0.06); }); }
    P.innerShade('#6a4a30', { alpha: 0.25, blurPx: 10 }); };
  const gable = (P) => { const { box } = P; P.gradient(P2.shade(V.wall, 0.02), P2.shade(V.wall, -0.12), 0.4); P.felt(0.7);
    P.layer((g) => { g.fillStyle = '#b89c80'; g.fillRect(box.x0, box.y0, box.w, 0.48); }, '#b89c80', { lip: 0.5 });
    const cx = (box.x0 + box.x1) / 2; P.layer((g) => { g.fillStyle = V.door; D.ell(g, cx, wallH + 0.8, 0.45, 0.45); }, V.door, { lip: 0.6 }); P.glow((g) => { g.fillStyle = V.window; D.ell(g, cx, wallH + 0.8, 0.3, 0.3); });
    P.innerShade('#6a4a30', { alpha: 0.3, blurPx: 10 }); };
  const roof = (P) => { const { box } = P; P.fill(V.tile); P2.scallopTiles(P, { x0: box.x0, x1: box.x1, y0: box.y0, y1: box.y1 }, { color: V.tile, rows: 6 }); P.innerShade('#5a2414', { alpha: 0.3, blurPx: 10 }); };
  const node = boxFold({ w, d, wallH, roofH, overhang: 0.35, paper: H.paper, seed: 91, paints: { front, gable, roof }, print: H.cardOpts(x, z) });
  const h = popup(null, null, { node, height: wallH + roofH, x, z, yaw }); H.glowing(h.group); h.khoi = { object: node.userData.ridge, offset: [-w * 0.25, 0.2, 0] }; return h; };
const leu = (x, z, yaw = -1, mau = '#4f8f7c', seed = 61) => { const vai = (P) => { const { box } = P; P.gradient(P2.shade(mau, 0.06), P2.shade(mau, -0.1), 0.5); P.felt(0.8); P.layer((g) => { for (let k = 0; k < 3; k++) g.fillRect(box.x0 + box.w * (0.14 + k * 0.3), box.y0, box.w * 0.08, box.h); }, C.cream, { lip: 0.6 }); P.innerShade(P2.shade(mau, -0.5), { alpha: 0.3, blurPx: 10 }); };
    const cua = (P) => { const { box } = P, cx = (box.x0 + box.x1) / 2; P.gradient(P2.shade(mau, 0.1), mau, 0.5); P.felt(0.8); P.layer((g) => { g.beginPath(); g.moveTo(cx - 1.3, 0); g.lineTo(cx + 1.3, 0); g.lineTo(cx, 3.3); g.closePath(); g.fill(); }, '#4a3a34', { lip: 0.7 }); P.layer((g) => { for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 1.35, 0); g.lineTo(cx + s * 0.75, 0); g.lineTo(cx, 3.4); g.closePath(); g.fill(); } }, C.cream, { lip: 0.7 }); };
    const node = boxFold({ w: 5.4, d: 5, wallH: 0.5, roofH: 3.8, overhang: 0.25, paper: H.paper, seed, paints: { front: vai, gable: cua, roof: vai }, print: H.cardOpts(x, z) }); return popup(null, null, { node, height: 4.3, x, z, yaw }); };
const huyHieu = (anh, x, z, { cao = 9 } = {}) => { const node = new H.THREE.Group(), im = imageCard(anh, { height: cao, paper: H.paper, thickness: 0.12, maxPx: 1400, contact: 0.05, back: 'kraft' }); im.position.set(0, 1.5, 0.1); node.add(im);
  const [p, q] = P2.drawnPiece((g, ink) => { g.fillStyle = ink(C.wood); D.poly(g, [[-3.2, 0], [-2.5, 0], [-1.4, 5], [-2.1, 5]]); D.poly(g, [[3.2, 0], [2.5, 0], [1.4, 5], [2.1, 5]]); D.rect(g, -2.9, 0.9, 5.8, 0.5); g.fillStyle = ink('#a5744a', 'print'); D.rect(g, -2.8, 1.08, 5.6, 0.1); }, { w: 7, h: 5.2, name: 'gia do' });
  node.add(makeCard(p, { paint: q, paper: H.paper, thickness: 0.1, edgeWidth: 0.06, pxPerUnit: 40, seed: 5 })); return popup(null, null, { node, height: cao + 1.5, x, z, yaw: 0 }); };
const bien = (chu, x, z, { w = 3.6, mau = C.cream, muc = '#3a2010', scale = 1, size = 1.0, dong2 = null } = {}) => { const h = dong2 ? 2.7 : 1.5, [p, q] = P2.drawnPiece((g, ink) => { g.fillStyle = ink('#7a5232'); D.rect(g, -w * 0.32, 0, 0.24, 1.2); D.rect(g, w * 0.32 - 0.24, 0, 0.24, 1.2); g.fillStyle = ink('#a5744a'); D.rect(g, -w / 2, 0.7, w, h, 0.25); g.fillStyle = ink(mau); D.rect(g, -w / 2 + 0.16, 0.86, w - 0.32, h - 0.32, 0.16); }, { w: w + 0.3, h: h + 0.9, name: 'bien ' + chu });
  return popup(p, (P) => { q(P); P.text(chu, 0, dong2 ? 2.42 : 0.7 + h / 2 - 0.02, { size, font: FONT, weight: 900, color: muc, maxWidth: w - 0.7 }); if (dong2) P.text(dong2, 0, 1.32, { size: size * 0.5, font: FONT, weight: 900, color: C.col, maxWidth: w - 0.7 }); }, { x, z, yaw: 0, scale, effects: 1 }); };

// ==== lá khổng lồ để chỉ triệu chứng: dom = [[x, y, bán kính]...], chay = cháy từ chóp ====
const laTo = (x, z, { scale = 1, yaw = 0, chay = true, dom = [[0.95, 5.3, 1.35], [-1.25, 7.7, 1.0], [-1.1, 3.9, 0.62], [1.25, 8.6, 0.6]] } = {}) => {
  const LH = 13.5, half = (t) => 2.65 * Math.pow(Math.sin(Math.PI * Math.pow(Math.min(1, Math.max(0, t)), 0.86)), 0.78) * (t > 0.86 ? 1 - 0.25 * (t - 0.86) / 0.14 : 1);
const laPts = (() => { const R = [], Lf = [], y0 = 1.3; for (let i = 0; i <= 60; i++) { const t = i / 60, y = y0 + t * (LH - y0), w = Math.max(0.09, half(t)); R.push([w, y]); Lf.unshift([-w, y]); } return [[-0.2, 0], [0.2, 0], ...R, ...Lf]; })();
const blob = (g, x, y, rx, ry, s) => { g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * 6.2832, k = 1 + 0.07 * Math.sin(a * 3 + s) + 0.05 * Math.sin(a * 5 + s * 2); g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k); } g.closePath(); g.fill(); };
const DOM = dom;
const inLa = (P) => { const r = P.r;
  P.gradient('#5c8c46', '#3f6f34', 0.4); P.felt(0.8);
  P.layer((g) => { g.fillStyle = '#4c7a3c'; g.beginPath(); g.moveTo(0, 1); for (let i = 0; i <= 40; i++) { const t = i / 40; g.lineTo(half(t) * 0.95, 1.3 + t * (LH - 1.4)); } g.lineTo(0, LH); g.closePath(); g.fill(); }, '#4c7a3c', { lip: 0.6 });
  P.layer((g) => { for (let k = 0; k < 10; k++) { const t = 0.08 + k * 0.085, y = 1.3 + t * (LH - 1.3); for (const s of [-1, 1]) fillLimb(g, 0, y, s * half(t) * 0.5, y + 0.45, s * half(t + 0.09) * 0.88, y + 1.25, 0.12, 0.05); } }, '#8fb065', { lip: 0.4, depth: 0.4 });
  P.layer((g) => { g.fillStyle = '#c9b56a'; fillLimb(g, 0, 0, 0, LH / 2, 0, LH - 0.2, 0.42, 0.1); }, '#c9b56a', { lip: 0.8 });
  const chop = (y, c, s) => P.layer((g) => { g.fillStyle = c; g.beginPath(); g.moveTo(-4, LH + 1); g.lineTo(4, LH + 1); for (let i = 0; i <= 30; i++) { const x = 4 - i / 30 * 8; g.lineTo(x, y + Math.sin(x * 2.1 + s) * 0.28 + Math.sin(x * 4.3) * 0.12 - Math.abs(x) * 0.22); } g.closePath(); g.fill(); }, c, { lip: 0.6, depth: 0.7 });
  if (chay) { chop(10.0, '#e9c24a', 0.4); chop(10.45, '#7a4526', 0.6); chop(11.1, '#a8693a', 1.1); chop(11.8, '#c79a68', 1.8); }
  DOM.forEach(([x, y, q], i) => [['#e9c24a', 1.3], ['#6b3a20', 1], ['#a8693a', 0.8], ['#6f3e22', 0.6], ['#b98150', 0.42], ['#5c311b', 0.2]].forEach(([c, k]) => P.layer((g) => { g.fillStyle = c; blob(g, x, y, q * k, q * k * 1.05, i * 2 + k); }, c, { lip: 0.7, depth: 0.7 })));
  P.draw((g) => { g.fillStyle = 'rgba(40,20,10,0.75)'; for (const [x, y, q] of DOM) for (let k = 0; k < 14; k++) { const a = r() * 6.28, d = q * (0.25 + r() * 0.6); g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 0.045, 0, 7); g.fill(); } });
  P.innerShade('#1f3a18', { alpha: 0.3, blurPx: 14 }); };
  return popup(laPts, inLa, { x, z, yaw, scale, sway: 0.15, effects: 1, res: 1.4 }); };
// nhãn giấy gắn lên một thẻ (the): trả về vật có hien(k) với k = giây kể từ lúc bật
const nhan = (the, chu, w, x, y, { mau = '#f4e8cc', trai = true } = {}) => { const pv = new H.THREE.Group();
  const pts = trai ? [[0, 0], [w, 0], [w, 1.0], [0, 1.0]] : [[-w, 0], [0, 0], [0, 1.0], [-w, 1.0]];
  const m = makeCard(pts, { paper: H.paper, thickness: 0.08, edgeWidth: 0.05, pxPerUnit: 70, seed: 70 + w * 10, folds: [], paint: (P) => { const cx = trai ? w / 2 : -w / 2; P.gradient(P2.shade(mau, 0.06), P2.shade(mau, -0.05), 0.4); P.felt(0.5); P.text(chu, cx, 0.5, { size: 0.58, font: FONT, weight: 900, color: '#3a2010', maxWidth: w - 0.35 }); } });
  pv.add(m); pv.position.set(x, y, 0.42); the.pivot.children[0].add(pv); const d = trai ? -1 : 1; return { hien: (k) => { pv.visible = k >= 0; pv.rotation.y = k < 0 ? 0 : d * 1.45 * Math.exp(-6.5 * k) * Math.cos(11 * k); } }; };

// ==== đặt hình ====
const DUNG = { bui: (r) => K.bush(r), co: (r) => K.tuft(r), da: (r) => K.rock(r), sen: (r) => K.sen(r), boCau: () => K.bocau(), ga: (r) => K.hen(r), lu: () => K.jar(), sotTrai: () => K.basket(), dongTrai: () => K.pile(), hangRao: () => K.fence(), sotLa, chauSen: (r) => chau(r), den: () => den(), lua: () => lua() };
const dat = (ten, x, z, o = {}) => { if (!DUNG[ten]) throw new Error('không có hình "' + ten + '", có: ' + Object.keys(DUNG)); const [p, q] = DUNG[ten](rnd); if (ten === 'bui' || ten === 'chauSen') VI_TRI_HOA.push([x, z]); return popup(p, q, { x, z, ...(ten === 'lua' ? { cross: true, sway: 0.5 } : {}), ...o }); };
const sauRieng = (seed, o = {}) => { const G = durianGeom(P2.rng(seed), o); return [durianCut(G, 'sau rieng ' + seed), paintDurian(G, o)]; };
// một cây đơn: loai cay | hoa | sauRieng | chuoi | tieu
const LOAI = { cay: (s) => crownPiece(s, { w: 8, h: 11 }), hoa: (s) => crownPiece(s, { w: 7, h: 8, leaf: '#5a9468', light: '#8cb878', hoa: s % 2 ? C.pink : '#fbf1dc', fat: 0.4 }), sauRieng: (s) => sauRieng(s, { w: 7.6 + s % 3 * 0.5, h: 10 + s % 4 * 0.4, fruit: 5 + s % 3 * 2 }), chuoi: (s) => bananaPiece(s), tieu: (s) => pepperPiece(s) };
const cay = (loai, x, z, { seed = 400, scale = 1, sway = 0.3 } = {}) => { const [p, q] = LOAI[loai](seed); return popup(p, q, { x, z, cross: true, scale, sway }); };
// rải cây và bụi kín thế giới, chừa chỗ: chua = [[x, z, bán kính ngang, bán kính dọc], ...]; trước mỗi trạm (phía máy quay) chỉ rải cây thấp nhờ trongCay
const rai = ({ chua: CHUA = [], loai = ['cay', 'cay', 'hoa', 'chuoi'], x0 = -66, x1 = 66, z0 = -74, z1 = 18, buoc = [8.2, 7.6], day = 0.58, bien: moc = [] } = {}) => {
  const trong = (x, z, m = 0) => CHUA.some(([a, b, rx, rz]) => ((x - a) / (rx + m)) ** 2 + ((z - b) / (rz + m)) ** 2 < 1), truocTram = (x, z) => CHUA.some(([a, b, rx, rz, kin]) => kin !== false && Math.abs(x - a) < rx + 3 && z > b - rz * 0.6);
  const KHUON = loai.flatMap((l, i) => [0, 1].map((k) => { const [pts, paint] = LOAI[l](300 + i * 10 + k); return { pts, mat: H.printed(pts, paint, { cross: true, res: 0.8 }) }; })), CAY = [], THAP = [], cho = [], ds = [];
  for (let z = z0; z <= z1; z += buoc[1]) for (let x = x0; x <= x1; x += buoc[0]) { const a = x + (rnd() - 0.5) * 4, b = z + (rnd() - 0.5) * 3.5, v = KHUON[Math.floor(rnd() * KHUON.length)], s = 0.85 + rnd() * 0.3; if (trong(a, b, 2.5) || truocTram(a, b)) continue; cho.push([a, b]); CAY.push(popup(v.pts, null, { x: a, z: b, cross: true, materials: v.mat, scale: s, sway: 0.35 })); }
  for (let z = -50; z <= 26; z += 2.6) for (let x = x0 + 6; x <= x1 - 6; x += 2.6) { const a = x + (rnd() - 0.5) * 2, b = z + (rnd() - 0.5) * 2; if (trong(a, b, 0.6) || cho.some(([p, q]) => Math.hypot(a - p, b - q) < 2.3) || ds.some(([p, q]) => Math.hypot(a - p, b - q) < 2.3) || rnd() > day) continue;
    ds.push([a, b]); const t = ['bui', 'bui', 'co', 'co', 'da'][Math.floor(rnd() * 5)]; THAP.push(dat(t, a, b, { yaw: (rnd() - 0.5) * 0.4, scale: 0.75 + rnd() * 0.35, sway: t === 'da' ? 0 : 0.6, res: 0.8 })); }
  return [...CAY, ...THAP]; };
return { C, V, K, popup, dat, cay, rai, nguoi, nongDan, chua, nhaNgoi, leu, huyHieu, bien, laTo, nhan, crownPiece, sauRieng, VI_TRI_HOA, rnd: () => rnd() };
}
