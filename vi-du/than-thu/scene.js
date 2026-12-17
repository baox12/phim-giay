// Bệnh thán thư trên sầu riêng: phim papercraft 9:16 có lồng tiếng; mọi mốc hình lấy từ moc.js (mốc từng câu đọc).
/* PAPER SPEC: cùng thế giới vườn-sau-rieng (đất đỏ bazan, lá xanh mặt dưới màu đồng), thêm nâu cháy #7a4526 / quầng vàng #e9c24a cho bệnh.
   CẢNH  1 cây bệnh | 2 mưa trên vườn | 3 lá khổng lồ: đốm, vòng đồng tâm, quầng vàng | 4 lá rụng | 5 cắt cành bệnh | 6 tán thoáng | 7 phun | 8 vườn khỏe */
import MOC from './moc.js';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { layeredCard, boxFold, makeCard } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { glideSchedule, polarCameraPos, checkContinuity } from 'papercraft/lib/paper-motion.js';
import { renderScoreOffline } from 'papercraft/lib/paper-music.js';
import { createHarness } from './harness.js';

const C = {
  ground: '#d6bb9c', soilA: '#d0b090', soilB: '#dcc6a8', grass: '#bdb78c', grassB: '#c8c094', lane: '#efe1c8', basin: '#b98a6c',
  leaf: '#4c7a3c', leafD: '#3a6232', leafL: '#6f9a4c', bronze: '#c99a48', fruit: '#b3b04a', spike: '#6f7a2c', fruitHi: '#dcd788',
  bark: '#6b4630', banana: '#8fae58', bananaD: '#6c8c42', pepper: '#3f6a38', berry: '#c2452d', pole: '#8a6a4a',
  tile: '#b9573a', wall: '#efdcb8', door: '#3f6f80', window: '#ffc45a', shirt: '#3e5f86', pants: '#35343f', hat: '#e4c886',
  skin: '#e8c7a0', cream: '#f4e8cc', ink: '#3a2414', rock: '#7f6c60', jar: '#8a5634', bamboo: '#c9a25e', hen: '#b8612e',
};
const D = P2.draw2;
const { fillLeaf, fillLimb } = P2;

// the lane (leading line): bends twice in view
const laneX = (z) => 4 + z * 0.42 + Math.sin(z * 0.14 + 0.5) * 2.6 + Math.sin(z * 0.23 + 1.2) * 1.6;
const laneDist = (x, z) => { let d = 1e9; for (let s = -5; s <= 5; s += 0.25) d = Math.min(d, Math.hypot(x - laneX(z + s), s)); return d; };

const HERO_TREE = [laneX(-3) - 6.5, -3];
const FARMER = [HERO_TREE[0] + 4.6, 1.2];
const HOUSE = [laneX(-19) + 9.5, -19];
const LEAF = [-38, 2];                              // trạm lá khổng lồ, tách khỏi cây chính

const H = createHarness({
  ground: C.ground, autoOpen: false, roam: true, crossTurn: 40,
  view: { pitch: 50, dist: 64, target: [0, 2, -6] }, bounds: { x0: -70, x1: 70, z0: -80, z1: 40 },
  subject: [FARMER[0], FARMER[1]],
});

// ---- orchard layout (computed first: the ground prints a basin under every tree) ----------------------------------
let rnd = P2.rng(11);
const keep = [];                                   // [x, z, r] no orchard tree here
const mark = (x, z, r) => keep.push([x, z, r]);
mark(HERO_TREE[0], HERO_TREE[1], 6.5); mark(FARMER[0], FARMER[1], 5); mark(HOUSE[0], HOUSE[1], 9); mark(LEAF[0], LEAF[1], 7);
const free = (x, z, m = 0) => laneDist(x, z) > 4.2 + m && keep.every(([a, b, r]) => Math.hypot(x - a, z - b) > r + m);
const trees = [];
{ const ang = -0.18, ca = Math.cos(ang), sa = Math.sin(ang);
  for (let i = -7; i <= 7; i++) for (let j = -9; j <= 4; j++) {
    const u = i * 9.5 + (rnd() - 0.5) * 1.6, v = j * 9 + (rnd() - 0.5) * 1.6;
    const x = u * ca - v * sa, z = u * sa + v * ca;
    if (z > 26 || z < -78 || Math.abs(x) > 62) continue;
    if (!free(x, z) || (z > LEAF[1] - 4 && Math.abs(x - LEAF[0]) < 13)) continue;   // tầm nhìn tới chiếc lá
    trees.push([x, z, rnd()]);
  } }
// the foreground corridor in front of the farmer stays low (tall trees nearer the camera would hide him)
const corridor = (x, z) => z > FARMER[1] - 2 && z < FARMER[1] + 22 && Math.abs(x - FARMER[0] - 2) < 9 + (z - FARMER[1]) * 0.4;

// ---- the printed ground ---------------------------------------------------------------------------------------
H.printGround(({ g, ppu, X, Z, rnd, washes, torn, band, ribbon, drifts }) => {
  washes([C.soilA, C.soilA, C.soilB, C.soilB, '#d4b896']);
  // grass cover between the rows: torn sage patches
  for (let k = 0; k < 46; k++) {
    const cx = -64 + rnd() * 128, cz = -78 + rnd() * 114, rx = 4 + rnd() * 7, rz = 2.5 + rnd() * 4;
    const pts = Array.from({ length: 22 }, (_, i) => { const a = i / 22 * 6.283, w = 1 + 0.12 * Math.sin(a * 3 + k) + 0.08 * Math.sin(a * 5 + k * 2); return [cx + Math.cos(a) * rx * w, cz + Math.sin(a) * rz * w]; });
    torn(pts, P2.rgba(k % 3 ? C.grass : C.grassB, 0.75));
  }
  // basins (bồn gốc): a darker ring of turned soil round every tree, with a pale rim
  const basin = (x, z, r) => {
    const ring = (k) => Array.from({ length: 26 }, (_, i) => { const a = i / 26 * 6.283, w = 1 + 0.05 * Math.sin(a * 4 + x); return [x + Math.cos(a) * r * k * w, z + Math.sin(a) * r * k * w * 0.9]; });
    torn(ring(1.12), P2.rgba('#e6d2b6', 0.8)); torn(ring(1), P2.rgba(C.basin, 0.85), 'rgba(250,236,214,0.3)');
    g.fillStyle = P2.rgba('#8f6650', 0.5);
    for (let q = 0; q < 14; q++) { const a = rnd() * 6.283, rr = Math.sqrt(rnd()) * r * 0.85; g.beginPath(); g.ellipse(X(x + Math.cos(a) * rr), Z(z + Math.sin(a) * rr), 0.12 * ppu, 0.08 * ppu, rnd() * 3, 0, 7); g.fill(); }
  };
  for (const [x, z] of trees) basin(x, z, 2.6);
  basin(HERO_TREE[0], HERO_TREE[1], 3.4);
  // the lane: a torn strip of pale earth with two wheel ruts and grit
  torn(band(laneX, (z) => 2.3 + Math.sin(z * 0.4) * 0.15), C.lane);
  for (const s of [-0.9, 0.9]) ribbon((z) => laneX(z) + s, 0.35, P2.rgba('#c9a684', 0.45), undefined, undefined, 0.15);
  for (const sd of [-1, 1]) ribbon((z) => laneX(z) + sd * 2.55, 0.4, P2.rgba('#a8a272', 0.35), undefined, undefined, 0.15);
  for (let k = 0; k < 2400; k++) {
    const z = -80 + rnd() * 120, x = laneX(z) + (rnd() - 0.5) * 4, r = (0.05 + rnd() * 0.07) * ppu;
    g.fillStyle = rnd() < 0.6 ? P2.rgba('#b98f6e', 0.55) : P2.rgba('#fff4e0', 0.7);
    g.beginPath(); g.ellipse(X(x), Z(z), r * 1.3, r, rnd() * 3, 0, 7); g.fill();
  }
  // grass ticks, red soil specks and fallen bronze leaves in drifts
  drifts((x, y) => {
    const q = rnd();
    if (q < 0.6) { g.strokeStyle = P2.rgba(rnd() < 0.5 ? '#7d8a52' : '#9aa264', 0.75); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 3, y - 5 - rnd() * 5); g.stroke(); }
    else if (q < 0.85) { g.fillStyle = P2.rgba('#a8644a', 0.6); g.beginPath(); g.arc(x, y, 1.6, 0, 7); g.fill(); }
    else { g.fillStyle = P2.rgba(C.bronze, 0.85); g.beginPath(); g.ellipse(x, y, 4, 1.8, rnd() * 3, 0, 7); g.fill(); }
  });
});

// ---- the pieces ---------------------------------------------------------------------------------------------------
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
  P.gradient(P2.shade(C.leaf, 0.1), P2.shade(C.leafD, -0.05), 0.6); P.felt(0.9);
  // tiers as stacked cut layers, back (top) to front (bottom), each a step lighter toward the front
  for (let i = G.tiers.length - 1; i >= 0; i--) { const t = G.tiers[i];
    P.layer((g) => { g.fillStyle = P2.shade(i % 2 ? C.leafD : C.leaf, 0.04 * (3 - i)); g.beginPath(); g.ellipse(t.cx, t.cy, t.rx * 0.97, t.ry * 0.94, 0, 0, 7); g.fill(); }, C.leaf, { lip: 0.7, depth: 0.8 }); }
  // trunk + near-horizontal limbs under each tier
  P.layer((g) => {
    fillLimb(g, 0, -0.1, 0.02 * G.w, G.h * 0.3, 0, G.h * 0.78, G.trunkW, G.trunkW * 0.35);
    G.tiers.slice(0, 3).forEach((t, i) => { for (const s of [-1, 1]) { const y0 = t.cy - t.ry * 0.35; fillLimb(g, 0, y0 - 0.2, s * t.rx * 0.35, y0 - t.ry * 0.15, s * t.rx * 0.78, y0 + t.ry * 0.1 * r(), G.trunkW * (0.42 - i * 0.07), G.trunkW * 0.12); } });
  }, C.bark, { lip: 0.8 });
  // leaves: green ovals with bronze undersides showing (the durian's own accent), at the tier rims and spread inside
  const leaves = [], L = G.w * 0.12;
  for (const t of G.tiers) { const n = Math.round(t.rx / L * 3.4);
    for (let k = 0; k < n; k++) { const a = Math.PI * (0.05 + 0.9 * k / Math.max(1, n - 1)) + (r() - 0.5) * 0.25, rr = 0.7 + r() * 0.22;
      leaves.push({ x: t.cx + Math.cos(a) * t.rx * rr, y: t.cy + Math.sin(a) * t.ry * rr * 0.9 - t.ry * 0.15, a: a - Math.PI / 2 + (r() - 0.5) * 0.9 + (Math.cos(a) > 0 ? -0.6 : 0.6), L: L * (0.85 + r() * 0.3) }); } }
  const tones = [C.leafL, C.bronze, P2.shade(C.leafD, -0.15)], tone = (i) => (i % 10 < 5 ? 0 : i % 10 < 8 ? 1 : 2);
  P.layer((g) => leaves.forEach((q, i) => { g.fillStyle = tones[tone(i)]; fillLeaf(g, q.x, q.y, q.L, q.a, 0.36); }), C.leafL, { lip: 0.7, depth: 0.8 });
  P.draw((g) => { g.lineWidth = L * 0.04; g.lineCap = 'round'; leaves.forEach((q, i) => { const c = Math.cos(q.a), s = Math.sin(q.a); g.strokeStyle = P2.rgba(P2.shade(tones[tone(i)], -0.35), 0.5); g.beginPath(); g.moveTo(q.x + c * q.L * 0.15, q.y + s * q.L * 0.15); g.lineTo(q.x + c * q.L * 0.8, q.y + s * q.L * 0.8); g.stroke(); }); });
  // cream blossom clusters (a few, on trees still flowering)
  if (blossom) P.layer((g) => { g.fillStyle = C.cream; for (let i = 0; i < blossom; i++) { const q = leaves[Math.floor(r() * leaves.length)]; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(q.x + (r() - 0.5) * L * 0.5, q.y + (r() - 0.5) * L * 0.5, L * 0.09, 0, 7); g.fill(); } } }, C.cream, { lip: 0.6, depth: 0.6 });
  // fruit: stalk, a yellow-green body, rows of dark spikes, a pale highlight on the lit side
  P.layer((g) => { g.fillStyle = C.bark; for (const f of G.fr) g.fillRect(f.x - 0.05, f.y, 0.1, f.ry * 1.6); }, C.bark, { lip: 0.4 });
  P.layer((g) => { for (const f of G.fr) { g.fillStyle = P2.shade(C.fruit, (r() - 0.5) * 0.1); g.beginPath(); g.ellipse(f.x, f.y, f.rx, f.ry, 0, 0, 7); g.fill(); } }, C.fruit, { lip: 0.9, depth: 1 });
  P.draw((g) => { for (const f of G.fr) {
    g.fillStyle = P2.rgba(C.fruitHi, 0.75); g.beginPath(); g.ellipse(f.x - f.rx * 0.35, f.y + f.ry * 0.3, f.rx * 0.32, f.ry * 0.4, 0.4, 0, 7); g.fill();
    g.fillStyle = P2.rgba(C.spike, 0.85); const s = f.rx * 0.16;
    for (let yy = -0.75; yy <= 0.8; yy += 0.3) for (let xx = -0.8 + (Math.round(yy * 10) % 2 ? 0.15 : 0); xx <= 0.8; xx += 0.32) {
      if (xx * xx + yy * yy > 0.75) continue; const px = f.x + xx * f.rx, py = f.y + yy * f.ry;
      g.beginPath(); g.moveTo(px - s, py - s * 0.6); g.lineTo(px + s, py - s * 0.6); g.lineTo(px, py + s); g.closePath(); g.fill(); } } });
  P.innerShade(P2.shade(C.leafD, -0.5), { alpha: 0.3, blurPx: 10 });
};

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
// PEPPER POST (trụ tiêu): a wooden pole wrapped in a column of vine, with red and green pepper spikes
function pepperPiece(seed, h = 6) {
  const r0 = P2.rng(seed), lobes = Array.from({ length: 7 }, (_, i) => ({ y: 0.6 + i * (h - 1.2) / 6, rx: 0.8 + r0() * 0.2, ry: 0.65 }));
  const pts = P2.fromDrawing((g) => { D.rect(g, -0.16, 0, 0.32, h); for (const l of lobes) D.ell(g, (r0() - 0.5) * 0.1, l.y, l.rx, l.ry); }, { w: 4.2, h: h + 2.2, name: 'pepper' });
  const paint = (P) => {
    const r = P.r; P.gradient(P2.shade(C.pepper, 0.1), P2.shade(C.pepper, -0.12), 0.5); P.felt(0.8);
    P.layer((g) => { g.fillStyle = C.pole; g.fillRect(-0.16, h - 0.8, 0.32, 1); }, C.pole, { lip: 0.5 });
    P.layer((g) => { for (let k = 0; k < 26; k++) { g.fillStyle = k % 3 ? '#5f8a4a' : '#7ea05a'; fillLeaf(g, (r() - 0.5) * 1.2, 0.4 + r() * (h - 1.2), 0.55, r() * 6.28, 0.5); } }, '#5f8a4a', { lip: 0.6, depth: 0.6 });
    P.layer((g) => { for (let k = 0; k < 9; k++) { const x = (r() - 0.5) * 1.1, y = 0.6 + r() * (h - 1.6); g.fillStyle = k % 3 ? C.berry : '#e0a03a'; for (let q = 0; q < 5; q++) { g.beginPath(); g.arc(x + (r() - 0.5) * 0.08, y - q * 0.11, 0.075, 0, 7); g.fill(); } } }, C.berry, { lip: 0.5, depth: 0.5 });
    P.innerShade(P2.shade(C.pepper, -0.5), { alpha: 0.3, blurPx: 6 });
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
const K = {
  bush: (r) => { const w = 3.6 + r() * 1.4; return [P2.roughen(P2.shape.mound(r, { w, h: w * 0.55, lobes: 7, depth: 0.18 }), r), bushPaint(r() < 0.5 ? '#5f8a48' : '#7c9650', r() < 0.6 ? (r() < 0.5 ? '#e07a4a' : '#e8b83e') : null)]; },
  tuft: (r) => [P2.shape.mound(r, { w: 2.6, h: 1.9, lobes: 7, depth: 0.42 }), bushPaint('#8f9a5a', null)],
  rock: (r) => { const w = 2.4 + r() * 1.4; return [P2.roughen(P2.shape.mound(r, { w, h: w * 0.55, lobes: 4, depth: 0.1 }), r), rockPaint]; },
  jar: () => P2.drawnPiece((g, ink) => { g.fillStyle = ink(C.jar); D.ell(g, 0, 0.75, 0.75, 0.72); D.rect(g, -0.5, 0, 1.0, 0.5, 0.2); g.fillStyle = ink(P2.shade(C.jar, -0.2)); D.rect(g, -0.45, 1.3, 0.9, 0.22, 0.08);
    g.fillStyle = ink('#e8c27a', 'print'); D.rect(g, -0.7, 0.8, 1.4, 0.07); D.rect(g, -0.66, 0.58, 1.32, 0.05); g.fillStyle = ink('#c8452d', 'print'); for (let k = -2; k <= 2; k++) D.ell(g, k * 0.26, 0.69, 0.05, 0.05); }, { w: 1.7, h: 1.6, name: 'jar' }),
  basket: () => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink(C.fruit); for (const [x, y] of [[-0.55, 1.15], [0.05, 1.3], [0.6, 1.12], [-0.25, 1.45], [0.35, 1.5]]) D.ell(g, x, y, 0.38, 0.42);
    g.fillStyle = ink(C.spike, 'print'); for (const [x, y] of [[-0.55, 1.15], [0.05, 1.3], [0.6, 1.12], [-0.25, 1.45], [0.35, 1.5]]) for (let a = 0; a < 6; a++) D.ell(g, x + Math.cos(a) * 0.2, y + Math.sin(a) * 0.24, 0.045, 0.045);
    g.fillStyle = ink(C.bamboo); D.poly(g, [[-1.1, 1.2], [1.1, 1.2], [0.8, 0], [-0.8, 0]]);
    g.fillStyle = ink('#a77e3e', 'print'); for (let k = 0; k < 4; k++) D.rect(g, -1.0 + k * 0.05, 0.18 + k * 0.26, 2.0 - k * 0.1 * 0 - 0.1 * (3 - k) * 0.6, 0.07); g.fillStyle = ink('#8a6230', 'print'); D.rect(g, -1.12, 1.12, 2.24, 0.12, 0.05);
  }, { w: 2.4, h: 2.0, name: 'basket' }),
  pile: () => P2.drawnPiece((g, ink) => {
    const F = [[-1.0, 0.42], [-0.2, 0.45], [0.65, 0.42], [-0.6, 1.05], [0.25, 1.08]];
    for (const [x, y] of F) { g.fillStyle = ink(P2.shade(C.fruit, (x * 7 % 1) * 0.1)); D.ell(g, x, y, 0.42, 0.45); }
    g.fillStyle = ink(C.spike, 'print'); for (const [x, y] of F) for (let a = 0; a < 7; a++) D.ell(g, x + Math.cos(a * 0.9) * 0.22, y + Math.sin(a * 0.9) * 0.25, 0.05, 0.05);
    g.fillStyle = ink(C.bark, 'print'); for (const [x, y] of F) D.rect(g, x - 0.04, y + 0.38, 0.08, 0.14);
  }, { w: 4.4, h: 2.6, name: 'durian pile' }),
  hen: (r) => { const col = r() < 0.5 ? C.hen : '#e3cfa6'; return P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#c98a2a'); D.rect(g, -0.12, 0, 0.06, 0.35); D.rect(g, 0.08, 0, 0.06, 0.35);
    g.fillStyle = ink(P2.shade(col, -0.25)); D.poly(g, [[-0.4, 0.55], [-0.75, 1.05], [-0.55, 0.5]]);
    g.fillStyle = ink(col); D.ell(g, -0.05, 0.6, 0.5, 0.34); D.ell(g, 0.38, 0.9, 0.18, 0.2);
    g.fillStyle = ink('#c8302a'); D.ell(g, 0.38, 1.1, 0.1, 0.07); g.fillStyle = ink('#e0a030'); D.poly(g, [[0.54, 0.92], [0.68, 0.88], [0.54, 0.84]]);
    g.fillStyle = ink(P2.shade(col, -0.3), 'print'); D.ell(g, -0.1, 0.62, 0.25, 0.14); g.fillStyle = ink('#2a1608', 'print'); D.ell(g, 0.42, 0.94, 0.035, 0.035);
  }, { w: 1.6, h: 1.3, name: 'hen' }); },
  fence: () => P2.drawnPiece((g, ink) => { g.fillStyle = ink(C.bamboo); for (let k = 0; k < 7; k++) D.rect(g, -2.4 + k * 0.78, 0, 0.26, 1.6 + (k % 2) * 0.2, 0.12); g.fillStyle = ink('#a77e3e'); D.rect(g, -2.5, 0.5, 5.2, 0.16); D.rect(g, -2.5, 1.15, 5.2, 0.16); }, { w: 5.4, h: 1.9, name: 'fence' }),
};
// the farmer: front card (nón lá, indigo shirt, holding a durian) + a profile card behind it (a T)
const farmerFront = (cam = 'trai') => P2.drawnPiece((g, ink) => {
  if (cam === 'binh') { g.fillStyle = ink('#3f7f9a'); D.rect(g, -0.62, 1.55, 1.24, 1.3, 0.2); }          // bình phun đeo lưng
  g.fillStyle = ink(C.pants); D.rect(g, -0.34, 0.12, 0.28, 1.45, 0.08); D.rect(g, 0.06, 0.12, 0.28, 1.45, 0.08);
  g.fillStyle = ink('#5a3a22'); D.rect(g, -0.38, 0, 0.34, 0.16, 0.06); D.rect(g, 0.04, 0, 0.34, 0.16, 0.06);
  g.fillStyle = ink(C.shirt); D.rect(g, -0.52, 1.4, 1.04, 1.25, 0.2); D.rect(g, -0.7, 1.6, 0.26, 0.95, 0.12); D.rect(g, 0.44, 1.6, 0.26, 0.95, 0.12);
  g.fillStyle = ink(P2.shade(C.shirt, -0.2), 'print'); D.rect(g, -0.04, 1.45, 0.06, 1.1); for (const y of [1.65, 2.0, 2.35]) D.ell(g, 0.12, y, 0.04, 0.04);
  g.fillStyle = ink(C.skin); D.rect(g, -0.11, 2.6, 0.22, 0.2); D.ell(g, 0, 2.95, 0.3, 0.32); D.ell(g, -0.48, 1.62, 0.12, 0.11); D.ell(g, 0.48, 1.62, 0.12, 0.11);
  g.fillStyle = ink('#2a1608', 'print'); D.ell(g, -0.11, 2.92, 0.035, 0.045); D.ell(g, 0.11, 2.92, 0.035, 0.045); g.fillStyle = ink('#9a4a30', 'print'); D.rect(g, -0.08, 2.78, 0.16, 0.035, 0.015);
  g.fillStyle = ink('#d98a6a', 'print'); D.ell(g, -0.19, 2.84, 0.05, 0.035); D.ell(g, 0.19, 2.84, 0.05, 0.035);
  g.fillStyle = ink(C.hat); D.poly(g, [[-0.95, 3.08], [0.95, 3.08], [0.05, 3.75], [-0.05, 3.75]]);
  g.fillStyle = ink('#c8a660', 'print'); for (let k = 1; k < 4; k++) D.rect(g, -0.95 + k * 0.22, 3.08 + k * 0.155, 1.9 - k * 0.44, 0.03); g.fillStyle = ink('#b8452d', 'print'); D.rect(g, -0.6, 3.1, 1.2, 0.05);
  if (cam === 'trai') {
    g.fillStyle = ink(C.fruit); D.ell(g, 0, 1.72, 0.4, 0.45);
    g.fillStyle = ink(C.spike, 'print'); for (let a = 0; a < 9; a++) { const rr = a < 6 ? 0.22 : 0.08; D.ell(g, Math.cos(a * 1.05) * rr, 1.72 + Math.sin(a * 1.05) * rr * 1.15, 0.045, 0.045); }
    g.fillStyle = ink(C.bark, 'print'); D.rect(g, -0.03, 2.1, 0.06, 0.12);
  } else if (cam === 'keo') {                                                      // kéo cắt cành, giơ về phía cây
    g.fillStyle = ink(C.shirt); D.poly(g, [[-0.5, 2.5], [-0.42, 2.15], [-1.12, 2.0], [-1.16, 2.28]]); g.fillStyle = ink(C.skin); D.ell(g, -1.18, 2.14, 0.15, 0.15);
    g.fillStyle = ink('#b8402c'); D.poly(g, [[-1.15, 2.02], [-1.22, 2.2], [-1.62, 2.34], [-1.6, 2.2]]); D.poly(g, [[-1.15, 2.26], [-1.2, 2.08], [-1.62, 2.22], [-1.6, 2.38]]);
    g.fillStyle = ink('#8d979a'); D.poly(g, [[-1.56, 2.2], [-1.56, 2.4], [-2.2, 2.66], [-2.24, 2.54]]); D.poly(g, [[-1.56, 2.18], [-1.56, 2.36], [-2.26, 2.32], [-2.24, 2.2]]);
  } else {                                                                           // cần phun
    g.fillStyle = ink(C.shirt); D.poly(g, [[-0.5, 2.5], [-0.42, 2.12], [-1.1, 1.86], [-1.16, 2.14]]); g.fillStyle = ink(C.skin); D.ell(g, -1.16, 2.0, 0.15, 0.15);
    g.fillStyle = ink('#d9b24a'); D.poly(g, [[-0.9, 1.72], [-0.86, 1.86], [-2.5, 2.98], [-2.6, 2.86]]); g.fillStyle = ink('#4a5a60'); D.ell(g, -2.55, 2.92, 0.16, 0.14);
    g.fillStyle = ink('#e8dcc0', 'print'); D.rect(g, -0.36, 1.45, 0.08, 1.15); D.rect(g, 0.28, 1.45, 0.08, 1.15);
  }
}, { w: cam === 'trai' ? 2.0 : 5.6, h: 3.8, name: 'farmer ' + cam });
const farmerSide = (trai = true) => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink(P2.shade(C.pants, -0.05)); D.rect(g, -0.16, 0.12, 0.3, 1.45, 0.08); g.fillStyle = ink('#5a3a22'); D.rect(g, -0.18, 0, 0.45, 0.16, 0.06);
  g.fillStyle = ink(P2.shade(C.shirt, -0.08)); D.rect(g, -0.3, 1.4, 0.6, 1.25, 0.2);
  if (trai) { g.fillStyle = ink(C.fruit); D.ell(g, 0.42, 1.72, 0.32, 0.42); }
  g.fillStyle = ink(P2.shade(C.skin, -0.04)); D.ell(g, 0.02, 2.95, 0.28, 0.32); g.fillStyle = ink('#2a1a10'); D.ell(g, -0.1, 3.0, 0.2, 0.22);
  g.fillStyle = ink(P2.shade(C.hat, -0.05)); D.poly(g, [[-0.95, 3.08], [0.95, 3.08], [0.05, 3.75], [-0.05, 3.75]]);
  g.fillStyle = ink('#c8a660', 'print'); for (let k = 1; k < 4; k++) D.rect(g, -0.95 + k * 0.22, 3.08 + k * 0.155, 1.9 - k * 0.44, 0.03);
}, { w: 2.0, h: 3.8, name: 'farmer side' });

// ---- build -------------------------------------------------------------------------------------------------------
const W = { low: [], orchard: [], house: null, hero: null, farmer: null, props: [] };
const LIFE = { flowers: [], hens: [] };
const popup = (pts, paint, o) => H.popup(pts, paint, o);
// six printed durian variants, stamped across the orchard (vary scale and turn; twins kept apart by the grid)
rnd = P2.rng(21);
const VARIANTS = Array.from({ length: 6 }, (_, i) => { const G = durianGeom(P2.rng(500 + i), { w: 7.6 + rnd() * 1.2, h: 10 + rnd() * 1.6, fruit: 5 + (i % 3) * 2 }); const pts = durianCut(G, 'durian ' + i); return { pts, mat: H.printed(pts, paintDurian(G, { blossom: i === 4 ? 6 : 0 }), { cross: true, res: 0.8 }) }; });
const BANANAS = [0, 1, 2].map((i) => { const [pts, paint] = bananaPiece(700 + i); return { pts, mat: H.printed(pts, paint, { cross: true, res: 0.8 }) }; });
const PEPPERS = [0, 1].map((i) => { const [pts, paint] = pepperPiece(800 + i); return { pts, mat: H.printed(pts, paint, { cross: true, res: 0.8 }) }; });

for (const [x, z, k] of trees) {
  if (z > FARMER[1] + 2 && z < FARMER[1] + 13 && Math.abs(x - FARMER[0]) < 6) continue;   // keep the view to the farmer clear
  if (corridor(x, z)) { // low crop in the foreground corridor: pepper posts and bananas instead of tall trees
    const B = k < 0.5 ? BANANAS[Math.floor(k * 6) % 3] : PEPPERS[Math.floor(k * 4) % 2];
    W.orchard.push(popup(B.pts, null, { x, z, cross: true, materials: B.mat, scale: 0.9 + k * 0.2, sway: 0.5 })); continue; }
  const V = VARIANTS[Math.floor(k * 6)];
  W.orchard.push(popup(V.pts, null, { x, z, cross: true, materials: V.mat, scale: 0.9 + ((k * 13) % 1) * 0.25, sway: 0.35 }));
  // a banana or pepper post between some trees
  rnd = P2.rng(Math.floor(k * 1e6));
  if (rnd() < 0.45) { const a = rnd() * 6.28, x2 = x + Math.cos(a) * 4.6, z2 = z + Math.sin(a) * 4.2;
    if (free(x2, z2, -1.5) && !corridor(x2, z2)) { const B = rnd() < 0.5 ? BANANAS[Math.floor(rnd() * 3)] : PEPPERS[Math.floor(rnd() * 2)]; W.orchard.push(popup(B.pts, null, { x: x2, z: z2, cross: true, materials: B.mat, scale: 0.85 + rnd() * 0.25, sway: 0.5 })); } }
}
// low dressing in groups round the basins and along the lane
rnd = P2.rng(31);
const SIGN = [HERO_TREE[0] - 0.6, 3.4];
const placed = [];
for (let gz = -60; gz <= 24; gz += 2.6) for (let gx = -56; gx <= 50; gx += 2.6) {
  const x = gx + (rnd() - 0.5) * 2, z = gz + (rnd() - 0.5) * 2;
  if (Math.hypot(x - LEAF[0], z - LEAF[1]) < 3.2 || (Math.abs(x - SIGN[0]) < 3.4 && Math.abs(z - SIGN[1]) < 2.2) || laneDist(x, z) < 2.9 || Math.hypot(x - FARMER[0], z - FARMER[1]) < 3.4 || Math.hypot(x - HOUSE[0], z - HOUSE[1]) < 6.5 || Math.hypot(x - HERO_TREE[0], z - HERO_TREE[1]) < 2.6) continue;
  if (trees.some(([tx, tz]) => Math.hypot(x - tx, z - tz) < 2.2)) continue;
  if (rnd() < 0.45 || placed.some(([a, b]) => Math.hypot(x - a, z - b) < 2.2)) continue;
  placed.push([x, z]);
  const kind = ['bush', 'bush', 'tuft', 'tuft', 'rock'][Math.floor(rnd() * 5)];
  const [pts, paint] = K[kind](rnd);
  W.low.push(popup(pts, paint, { x, z, ...(x < -20 ? { yaw: (rnd() - 0.5) * 0.4 } : {}), scale: 0.75 + rnd() * 0.35, sway: kind === 'rock' ? 0 : 0.6, res: 0.8 }));
  if (kind === 'bush') LIFE.flowers.push([x, z]);
}
// the farmhouse: a box fold, cream plaster, blue doors, lit windows, red tile roof; jar and fence at the yard
{
  const [x, z] = HOUSE, w = 7, d = 4.8, wallH = 3.4, roofH = 2.6;
  const front = (P) => { const { box } = P; P.gradient(P2.shade(C.wall, 0.06), P2.shade(C.wall, -0.08), 0.4); P.felt(0.7);
    P.marks('dot', { color: P2.shade(C.wall, -0.25), alpha: 0.35, size: 0.03, density: 0.4 });
    P.layer((g) => { g.fillStyle = '#b89c80'; g.fillRect(box.x0, box.y0, box.w, box.h * 0.14); }, '#b89c80', { lip: 0.5 });
    P.layer((g) => { g.fillStyle = C.door; D.rect(g, -0.75, 0, 1.5, 2.3, 0.1); }, C.door, { lip: 0.8 });
    P.draw((g) => { g.fillStyle = P2.shade(C.door, -0.3); g.fillRect(-0.03, 0, 0.06, 2.3); for (const s of [-1, 1]) { g.fillRect(s * 0.38 - 0.25, 0.3, 0.5, 0.05); g.fillRect(s * 0.38 - 0.25, 1.2, 0.5, 0.05); } });
    for (const s of [-1, 1]) { const cx = s * 2.3; P.layer((g) => { g.fillStyle = C.door; g.fillRect(cx - 0.75, 1.1, 1.5, 1.4); }, C.door, { lip: 0.7 }); P.glow((g) => { g.fillStyle = C.window; g.fillRect(cx - 0.5, 1.25, 1.0, 1.1); }); P.draw((g) => { g.fillStyle = P2.shade(C.door, -0.25); g.fillRect(cx - 0.03, 1.25, 0.06, 1.1); g.fillRect(cx - 0.5, 1.78, 1.0, 0.06); }); }
    P.innerShade('#6a4a30', { alpha: 0.25, blurPx: 10 }); };
  const gable = (P) => { const { box } = P; P.gradient(P2.shade(C.wall, 0.02), P2.shade(C.wall, -0.12), 0.4); P.felt(0.7);
    P.layer((g) => { g.fillStyle = '#b89c80'; g.fillRect(box.x0, box.y0, box.w, 0.48); }, '#b89c80', { lip: 0.5 });
    const cx = (box.x0 + box.x1) / 2; P.layer((g) => { g.fillStyle = C.door; D.ell(g, cx, wallH + 0.8, 0.45, 0.45); }, C.door, { lip: 0.6 }); P.glow((g) => { g.fillStyle = C.window; D.ell(g, cx, wallH + 0.8, 0.3, 0.3); });
    P.innerShade('#6a4a30', { alpha: 0.3, blurPx: 10 }); };
  const roof = (P) => { const { box } = P; P.fill(C.tile); P2.scallopTiles(P, { x0: box.x0, x1: box.x1, y0: box.y0, y1: box.y1 }, { color: C.tile, rows: 6 }); P.innerShade('#5a2414', { alpha: 0.3, blurPx: 10 }); };
  const node = boxFold({ w, d, wallH, roofH, overhang: 0.35, paper: H.paper, seed: 91, paints: { front, gable, roof }, print: H.cardOpts(x, z) });
  W.house = popup(null, null, { node, height: wallH + roofH, x, z, yaw: -0.35 });
  H.glowing(W.house.group); LIFE.smoke = { object: node.userData.ridge, offset: [-w * 0.25, 0.2, 0] };
  const jx = x - 4.6, jz = z + 3.2; W.props.push(popup(...K.jar(), { x: jx, z: jz, scale: 1.3 }), popup(...K.jar(), { x: jx + 1.5, z: jz + 0.6, scale: 1.0 }));
  W.props.push(popup(...K.fence(), { x: x + 1.5, z: z + 4.8, yaw: -0.35 }));
  for (const [dx, dz] of [[-2.6, 4.2], [-1.4, 5.4], [0.4, 4.6]]) { const hh = popup(...K.hen(P2.rng(dx * 100 | 0)), { x: x + dx, z: z + dz, scale: 1.3 }); W.props.push(hh); LIFE.hens.push(hh); }
}
// ---- cây chính: cùng một khuôn cắt, in khác nhau (bệnh / khỏe), và bản đã tỉa tán thoáng hơn ---------------------------
const SICK = { leaf: '#74803e', leafD: '#566332', leafL: '#8a5230', bronze: '#c98a35' };
const inVoi = (mau, paint) => (P) => { const cu = { ...C }; Object.assign(C, mau); try { paint(P); } finally { Object.assign(C, cu); } };
const G = durianGeom(P2.rng(911), { w: 10, h: 13, fruit: 9 }), Gcut = durianCut(G, 'hero');
const GT = durianGeom(P2.rng(911), { w: 9.4, h: 13, fruit: 5 });                        // tỉa tán: tầng lá mỏng, có khoảng hở
GT.tiers.forEach((t, i) => { t.ry *= i < 4 ? 0.62 : 0.8; }); GT.fr.forEach((f) => { f.y += 0.45; });
const tree = (pts, paint) => popup(pts, paint, { x: HERO_TREE[0], z: HERO_TREE[1], cross: true, sway: 0.3 });
W.benh = tree(Gcut, inVoi(SICK, paintDurian(G))); W.tia = tree(durianCut(GT, 'tia'), paintDurian(GT)); W.khoe = tree(Gcut, paintDurian(G, { blossom: 4 }));
// nhà vườn: cầm kéo / đeo bình phun / ôm trái
const nguoi = (cam) => { const [pts, paint] = farmerSide(cam === 'trai'); return popup(...farmerFront(cam), { x: FARMER[0], z: FARMER[1], cross: 'half', second: { pts, paint }, yaw: 0.12, scale: 1.45 }); };
W.keo = nguoi('keo'); W.phun = nguoi('binh'); W.trai = nguoi('trai');
// sọt gom lá bệnh, sọt trái, đống trái
const sotLa = () => P2.drawnPiece((g, ink) => { const r = P2.rng(5);
  for (let k = 0; k < 13; k++) { g.fillStyle = ink(['#8a5230', '#b5722f', '#6f4326', '#9a8a3e'][k % 4]); fillLeaf(g, -0.8 + r() * 1.6, 0.95 + r() * 0.35, 0.95, Math.PI * (0.18 + r() * 0.64), 0.4); }
  g.fillStyle = ink(C.bamboo); D.poly(g, [[-1.1, 1.2], [1.1, 1.2], [0.8, 0], [-0.8, 0]]);
  g.fillStyle = ink('#a77e3e', 'print'); for (let k = 0; k < 4; k++) D.rect(g, -0.86 - k * 0.05, 0.18 + k * 0.26, 1.72 + k * 0.1, 0.07); g.fillStyle = ink('#8a6230', 'print'); D.rect(g, -1.12, 1.12, 2.24, 0.12, 0.05); }, { w: 3.4, h: 2.6, name: 'sot la benh' });
W.sotLa = popup(...sotLa(), { x: FARMER[0] + 2.1, z: FARMER[1] + 1.9, scale: 1.3, yaw: -0.1 });
W.sotTrai = popup(...K.basket(), { x: FARMER[0] - 3.0, z: FARMER[1] + 1.0, scale: 1.4, yaw: 0.2 });
W.dong = popup(...K.pile(), { x: FARMER[0] + 2.9, z: FARMER[1] - 0.4, scale: 1.4, yaw: -0.2 });
for (const [dx, dz] of [[4.6, 2.4], [-1.2, 4.0]]) { const hh = popup(...K.hen(P2.rng(77 + dx * 10 | 0)), { x: FARMER[0] + dx, z: FARMER[1] + dz, scale: 1.3 }); W.props.push(hh); LIFE.hens.push(hh); }
// bảng gỗ ghi số việc
const bang = (so, chu) => P2.drawnPiece((g, ink) => { g.fillStyle = ink('#7a5232'); D.rect(g, -1.5, 0, 0.26, 1.6); D.rect(g, 1.24, 0, 0.26, 1.6);
  g.fillStyle = ink('#b07a45'); D.rect(g, -2.35, 0.95, 4.7, 2.0, 0.22); g.fillStyle = ink(C.cream); D.rect(g, -2.15, 1.13, 4.3, 1.64, 0.16); g.fillStyle = ink('#b9472f'); D.ell(g, -1.4, 1.95, 0.62, 0.62); }, { w: 5, h: 3.1, name: 'bang ' + so });
const dungBang = (so, d1, d2) => { const [pts, paint] = bang(so); const F = '"Segoe UI Black", "Arial Black", sans-serif';
  return popup(pts, (P) => { paint(P); P.text(so, -1.4, 1.93, { size: 0.95, font: F, weight: 900, color: '#fff3da' }); P.text(d1, 0.68, 2.3, { size: 0.6, font: F, weight: 900, color: '#4a2a16', maxWidth: 2.7 }); P.text(d2, 0.68, 1.62, { size: 0.6, font: F, weight: 900, color: '#4a2a16', maxWidth: 2.7 }); }, { x: SIGN[0], z: SIGN[1], yaw: 0, scale: 1.05, effects: 1 }); };
W.b1 = dungBang('1', 'CẮT LÁ', 'BỆNH'); W.b2 = dungBang('2', 'TỈA TÁN', 'THOÁNG'); W.b3 = dungBang('3', 'PHUN', 'ĐÚNG NHÃN');

// ---- chiếc lá khổng lồ: phiến thuôn, chóp nhọn; cháy từ chóp vào, đốm nâu vòng đồng tâm có quầng vàng -------------------
const LH = 13.5, half = (t) => 2.65 * Math.pow(Math.sin(Math.PI * Math.pow(Math.min(1, Math.max(0, t)), 0.86)), 0.78) * (t > 0.86 ? 1 - 0.25 * (t - 0.86) / 0.14 : 1);
const laPts = (() => { const R = [], Lf = [], y0 = 1.3; for (let i = 0; i <= 60; i++) { const t = i / 60, y = y0 + t * (LH - y0), w = Math.max(0.09, half(t)); R.push([w, y]); Lf.unshift([-w, y]); } return [[-0.2, 0], [0.2, 0], ...R, ...Lf]; })();
const blob = (g, x, y, rx, ry, s) => { g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * 6.2832, k = 1 + 0.07 * Math.sin(a * 3 + s) + 0.05 * Math.sin(a * 5 + s * 2); g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k); } g.closePath(); g.fill(); };
const DOM = [[0.95, 5.3, 1.35], [-1.25, 7.7, 1.0], [-1.1, 3.9, 0.62], [1.25, 8.6, 0.6]];
const inLa = (P) => { const r = P.r;
  P.gradient('#5c8c46', '#3f6f34', 0.4); P.felt(0.8);
  P.layer((g) => { g.fillStyle = '#4c7a3c'; g.beginPath(); g.moveTo(0, 1); for (let i = 0; i <= 40; i++) { const t = i / 40; g.lineTo(half(t) * 0.95, 1.3 + t * (LH - 1.4)); } g.lineTo(0, LH); g.closePath(); g.fill(); }, '#4c7a3c', { lip: 0.6 });
  P.layer((g) => { for (let k = 0; k < 10; k++) { const t = 0.08 + k * 0.085, y = 1.3 + t * (LH - 1.3); for (const s of [-1, 1]) fillLimb(g, 0, y, s * half(t) * 0.5, y + 0.45, s * half(t + 0.09) * 0.88, y + 1.25, 0.12, 0.05); } }, '#8fb065', { lip: 0.4, depth: 0.4 });
  P.layer((g) => { g.fillStyle = '#c9b56a'; fillLimb(g, 0, 0, 0, LH / 2, 0, LH - 0.2, 0.42, 0.1); }, '#c9b56a', { lip: 0.8 });
  const chop = (y, c, s) => P.layer((g) => { g.fillStyle = c; g.beginPath(); g.moveTo(-4, LH + 1); g.lineTo(4, LH + 1); for (let i = 0; i <= 30; i++) { const x = 4 - i / 30 * 8; g.lineTo(x, y + Math.sin(x * 2.1 + s) * 0.28 + Math.sin(x * 4.3) * 0.12 - Math.abs(x) * 0.22); } g.closePath(); g.fill(); }, c, { lip: 0.6, depth: 0.7 });
  chop(10.0, '#e9c24a', 0.4); chop(10.45, '#7a4526', 0.6); chop(11.1, '#a8693a', 1.1); chop(11.8, '#c79a68', 1.8);
  DOM.forEach(([x, y, q], i) => [['#e9c24a', 1.3], ['#6b3a20', 1], ['#a8693a', 0.8], ['#6f3e22', 0.6], ['#b98150', 0.42], ['#5c311b', 0.2]].forEach(([c, k]) => P.layer((g) => { g.fillStyle = c; blob(g, x, y, q * k, q * k * 1.05, i * 2 + k); }, c, { lip: 0.7, depth: 0.7 })));
  P.draw((g) => { g.fillStyle = 'rgba(40,20,10,0.75)'; for (const [x, y, q] of DOM) for (let k = 0; k < 14; k++) { const a = r() * 6.28, d = q * (0.25 + r() * 0.6); g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 0.045, 0, 7); g.fill(); } });
  P.innerShade('#1f3a18', { alpha: 0.3, blurPx: 14 }); };
W.la = popup(laPts, inLa, { x: LEAF[0], z: LEAF[1], yaw: 0, sway: 0.12, effects: 1, res: 1.4 });
W.laNho = [[-4.6, -1.6, 0.42, 0.3], [4.8, -2.2, 0.48, -0.35]].map(([dx, dz, s, yaw]) => popup(laPts, inVoi({}, inLa), { x: LEAF[0] + dx, z: LEAF[1] + dz, yaw, scale: s, sway: 0.3 }));
// nhãn giấy bản lề đứng, lật ra trên mặt lá đúng lúc giọng đọc nhắc tới
const nhan = (chu, w, x, y, mau, trai) => { const pv = new H.THREE.Group(), F = '"Segoe UI Black", "Arial Black", sans-serif';
  const pts = trai ? [[0, 0], [w, 0], [w, 1.0], [0, 1.0]] : [[-w, 0], [0, 0], [0, 1.0], [-w, 1.0]];
  const m = makeCard(pts, { paper: H.paper, thickness: 0.08, edgeWidth: 0.05, pxPerUnit: 70, seed: 70 + w * 10, folds: [], paint: (P) => { const cx = trai ? w / 2 : -w / 2; P.gradient(P2.shade(mau, 0.06), P2.shade(mau, -0.05), 0.4); P.felt(0.5); P.text(chu, cx, 0.5, { size: 0.58, font: F, weight: 900, color: '#3a2010', maxWidth: w - 0.35 }); } });
  pv.add(m); pv.position.set(x, y, 0.42); W.la.pivot.children[0].add(pv); return { pv, d: trai ? -1 : 1 }; };
const N1 = nhan('VÒNG ĐỒNG TÂM', 4.5, -0.9, 2.75, '#f4e8cc', true), N2 = nhan('QUẦNG VÀNG', 3.6, 1.0, 9.15, '#f0cf62', false);

// ---- sự sống, mưa, lá rụng, giọt phun ----------------------------------------------------------------------------------
const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 5, wind: [0.9, 0.4] });
life.fallers({ count: 12, cut: 'leaf', colors: [C.bronze, C.leafL, '#a8823a'], size: [0.2, 0.3], land: 8 });
life.flyers({ count: 9, colors: ['#fff6e0', '#f6c64a', '#ef8a3c'], anchors: LIFE.flowers.slice(0, 12), roam: 1.4 });
life.puffs({ at: [LIFE.smoke], perEmitter: 4, life: 4.5, rise: 0.45, size: [0.25, 0.5], colors: ['#f3e8d2', '#ece0c8'] });
const laRung = life.bursts({ capacity: 130, cut: 'leaf', colors: ['#8a5230', '#c98a35', '#6f4326'], size: [0.2, 0.32], gravity: 0.55, drag: 1.6 });
const giot = life.bursts({ capacity: 620, cut: 'disc', colors: ['#eaf6f6', '#bfe0e6', '#f7f3e4'], size: [0.06, 0.11], gravity: 0.4, drag: 1.5 });
for (const h of LIFE.hens) life.critter(h.group, { behaviour: 'peck', roam: 1.2 });
const mua = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 9, wind: [0.9, 0.2] });
mua.fallers({ count: 2600, cut: 'streak', streak: true, colors: ['#f2fafb', '#d3e6ec'], size: [0.34, 0.5], fall: [10, 12], sway: 0, wind: 2.2, land: 0.05 });

// ---- phim: mốc câu đọc T[1..11], cắt cảnh ngay trước câu ----------------------------------------------------------------
const DUR = MOC.dur, T = [0, ...MOC.cau.map((c) => c.t0)], E = [0, ...MOC.cau.map((c) => c.t1)];
const cut = (i) => T[i] - 0.12, CX = HERO_TREE[0] + 2.2, ez = (u) => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };
// [bắt đầu, đích đầu, đích cuối, góc xoay đầu->cuối, độ chúc đầu->cuối, khoảng cách đầu->cuối, điểm nét]
const SHOTS = [
  [0, [CX - 0.6, 3.6, 1], [CX - 0.8, 4.6, 1], -0.2, 0.06, 47, 42, 58, 42, [CX - 2, 5, -2]],
  [cut(2), [CX - 1, 2, 0], [CX - 1, 2, 0], 0.32, 0.12, 46, 44, 54, 60, [CX - 2, 4, -2]],
  [cut(3), [LEAF[0], 5.0, LEAF[1] + 1], [LEAF[0] + 0.1, 4.8, LEAF[1] + 1], -0.2, 0.1, 38, 33, 46, 33, [LEAF[0], 6, LEAF[1]]],
  [cut(5), [CX - 1.6, 4.6, 1], [CX - 1.6, 4.0, 1], 0.26, 0.02, 40, 43, 37, 44, [CX - 2, 5, -2]],
  [cut(6), [CX - 0.2, 2.4, 3], [CX - 0.2, 2.4, 3], -0.16, 0.06, 43, 41, 45, 37, [CX, 3, 1]],
  [cut(8), [CX - 1.2, 3.8, 2.4], [CX - 1.2, 4.2, 2.4], 0.2, -0.02, 41, 42, 42, 45, [CX - 1, 5, 0]],
  [cut(9), [CX - 0.6, 3.0, 2.8], [CX - 0.8, 3.4, 2.8], -0.12, 0.14, 42, 40, 42, 37, [CX - 1, 4, 0]],
  [cut(10), [CX - 0.4, 3.2, 2.2], [CX + 1.6, 2.0, -4], 0.14, -0.12, 42, 49, 38, 64, [CX - 0.5, 4, 0]],
];
const shotAt = (t) => { let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1][0]) i++; return i; };
const cam = (t) => { const i = shotAt(t), S = SHOTS[i], t1 = i + 1 < SHOTS.length ? SHOTS[i + 1][0] : DUR - 0.5, u = ez((t - S[0]) / (t1 - S[0])), m = (a, b) => a + (b - a) * u;
  const tgt = S[1].map((v, k) => m(v, S[2][k])), azim = m(S[3], S[4]), pitchDeg = m(S[5], S[6]), dist = m(S[7], S[8]);
  return { tgt, yaw: azim, dist, pitchDeg, foc: S[9], pos: polarCameraPos({ target: tgt, azim, pitchDeg, dist, time: t, drift: 0.12 }) }; };
const chk = checkContinuity(cam, { duration: DUR, fps: 30, cuts: SHOTS.slice(1).map((s) => s[0]) }); if (!chk.ok) console.warn('camera path jumps', chk.issues);
// trời: khô nắng -> mưa âm u (câu 2) -> dịu -> nắng ấm (từ câu 8)
const MUA = { key: '#c3cfd6', ki: 2.5, dir: [-0.8, 0.62, 0.5], fill: '#8fa3b4', fi: 0.9, sky: '#b6c5cc', skyG: '#6f665c', si: 0.8, leak: '#4a4a50', post: { exposure: 1.0, tint: [0.97, 1.0, 1.03], saturation: 0.82, haze: '#a9b6b8' } };
H.setCameraController((t, dt, ctx) => { const c = cam(t); ctx.target.set(...c.tgt); ctx.camera.position.set(...c.pos); ctx.camera.lookAt(ctx.target); ctx.setFocus(...c.foc); ctx.fitShadow(ctx.lights, ctx.target);
  const i = shotAt(t); if (i === 1) H.mixMood('day', MUA, 1); else H.mixMood('day', 'day', 0); });
H.onStep((t, dt) => { const mu = shotAt(t) === 1; mua.group.visible = mu; mua.update(dt, H.target); life.update(dt, H.target);
  for (const [n, t0] of [[N1, MOC.nhan[0]], [N2, MOC.nhan[1]]]) { const k = t - t0; n.pv.visible = k >= 0; n.pv.rotation.y = k < 0 ? 0 : n.d * 1.45 * Math.exp(-6.5 * k) * Math.cos(11 * k); } });
// món ẩn/hiện khi đổi tờ: chỉ đổi lúc đang nằm phẳng
const AN = ['tia', 'khoe', 'phun', 'trai', 'sotLa', 'sotTrai', 'dong', 'b1', 'b2', 'b3'];
const veDau = () => { for (const k of AN) W[k].group.visible = false; for (const k of ['benh', 'keo']) W[k].group.visible = true; life.reset(H.target); mua.reset(H.target); };
H.onRestart(veDau); veDau();
const len = (k, d = 0) => { W[k].group.visible = true; H.fold(W[k], true, d); }, cat = (k) => { W[k].group.visible = false; W[k].reset(0); };
const doi = (a, b, t) => { H.cue(t, () => H.fold(W[a], false)); H.cue(t + 0.62, () => { cat(a); len(b); }); };
const ripple = (list, spread, speed) => { for (const h of list) { const d = Math.hypot(h.x - CX, h.z); h.set(1, Math.min(spread, d * speed) + h.jit * 4); } };
H.cue(0.02, () => { H.fold(W.benh); ripple(W.low, 0.7, 0.012); ripple(W.orchard, 0.9, 0.018); W.props.forEach((h, i) => h.set(1, 0.4 + i * 0.05)); W.house.set(1, 0.5); });
H.cue(0.55, () => H.fold(W.keo)); H.cue(0.9, () => H.recordFlap({ size: 0.8, up: true, pan: 0.3 }));
H.cue(cut(3) - 0.25, () => { H.fold(W.la); W.laNho.forEach((h, i) => h.set(1, 0.25 + i * 0.12)); });
for (let k = 0; k < 9; k++) H.cue(T[5] + 0.5 + k * 0.42, () => laRung.spawn([HERO_TREE[0] + Math.sin(k * 2.4) * 3, 5 + (k * 1.7) % 5, HERO_TREE[1] + 1.6], { count: 12, speed: [0.3, 0.9], upBoost: 0.3, life: [2.6, 3.6] }));
H.cue(T[7] - 0.05, () => len('b1')); for (let k = 0; k < 3; k++) H.cue(T[7] + 0.7 + k * 0.4, () => laRung.spawn([HERO_TREE[0] + 2.4, 6 - k * 0.5, HERO_TREE[1] + 2], { count: 10, speed: [0.3, 0.8], upBoost: 0.2, life: [1.6, 2.4] }));
H.cue(T[7] + 1.75, () => len('sotLa'));
doi('benh', 'tia', T[8] - 0.1); H.cue(cut(8), () => { cat('b1'); len('b2', 0.15); });
H.cue(cut(9), () => { cat('b2'); cat('keo'); cat('sotLa'); len('b3', 0.1); len('phun'); });
for (let t = T[9] + 1.0, k = 0; t < E[9] + 0.1; t += 0.13, k++) H.cue(t, () => { const u = (k % 5) / 4; giot.spawn([FARMER[0] - 3.8 - u * 1.6, 4.5 + u * 3.6, FARMER[1] + 0.4 - u * 1.2], { count: 15, speed: [0.4, 1.1], upBoost: 0.5, life: [0.7, 1.1] }); });
H.cue(cut(10), () => { for (const k of ['b3', 'phun', 'tia']) cat(k); len('khoe'); len('trai', 0.35); len('sotTrai', 0.6); len('dong', 0.75); });

// nhạc: trầm (La thứ) khi nói bệnh, sáng dần (Đô trưởng) từ câu 6
const B = (chord, melody) => ({ beats: 4, chord, melody, bass: [[0, chord[0] - 12 < 24 ? chord[0] : chord[0] - 12, 0.28]] });
const Am = [45, 52, 57, 60], Fj = [41, 48, 53, 57], Dm = [38, 45, 50, 53], Em = [40, 47, 52, 55], Cj = [36, 43, 48, 52], Gj = [43, 50, 55, 59];
const SCORE = { bpm: 76, gain: 0.55, wet: 0.34, reverbDuration: 2.6, seed: 9, fadeOut: 1.6, bars: [
  B(Am, [[0, 64, 0.6], [2, 60, 0.5]]), B(Fj, [[0, 57, 0.5], [2.5, 60, 0.5]]), B(Dm, [[0, 62, 0.6], [2, 57, 0.5]]), B(Em, [[0, 59, 0.5], [3, 55, 0.4]]),
  B(Am, [[0, 60, 0.6], [1.5, 64, 0.5]]), B(Fj, [[0, 60, 0.5], [2, 57, 0.5]]), B(Gj, [[0, 59, 0.6], [2, 62, 0.6]]),
  B(Cj, [[0, 64, 0.7], [1.5, 67, 0.6]]), B(Gj, [[0, 62, 0.6], [2, 67, 0.6]]), B(Am, [[0, 64, 0.6], [2, 69, 0.6]]), B(Fj, [[0, 65, 0.6], [2, 69, 0.6]]),
  B(Cj, [[0, 67, 0.7], [1, 69, 0.6], [2, 72, 0.7]]), B(Gj, [[0, 71, 0.6], [2, 67, 0.6]]), B(Cj, [[0, 72, 0.7], [2, 67, 0.5]]) ] };
H.setMusicRenderer((sec, sr, from) => renderScoreOffline(SCORE, sec, { sampleRate: sr, from }));
H.start();
