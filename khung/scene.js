// CẢNH MẪU: chạy được ngay với mọi kịch bản từ 2 câu. Sửa lại cho đúng nội dung từng câu (tham-khao/viet-canh.md).
import MOC from './moc.js';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { createHarness } from './harness.js';
import { taoKit, ring } from './kit-viet.js';
import { taoPhim } from './phim.js';

const H = createHarness({ ground: '#d6c6a4', autoOpen: false, roam: true, crossTurn: 40, view: { pitch: 50, dist: 64, target: [0, 2, -6] }, bounds: { x0: -72, x1: 72, z0: -80, z1: 40 }, subject: [0, 0] });
const K = taoKit(H), F = taoPhim(H, MOC);

// 1. Nền in: vệt màu loang, mảng cỏ xé, lối đi uốn cong
const loi = (z) => 5 + z * 0.35 + Math.sin(z * 0.14) * 2.4;
H.printGround(({ g, rnd, washes, torn, band, drifts }) => {
  washes(['#d8c9a8', '#d2c19c', '#dccfb2', '#cfc39a']);
  for (let k = 0; k < 55; k++) torn(ring(-68 + rnd() * 136, -78 + rnd() * 114, 4 + rnd() * 7, 2.5 + rnd() * 4, 0.1), P2.rgba(k % 3 ? '#b8bd8e' : '#c6c89e', 0.8));
  torn(band(loi, () => 2.3), '#efe3c8');
  drifts((x, y) => { g.strokeStyle = P2.rgba(rnd() < 0.5 ? '#7d8a52' : '#9aa264', 0.75); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 3, y - 5 - rnd() * 5); g.stroke(); });
});

// 2. Thế giới: có sẵn từ đầu
F.mo(K.rai({ chua: [[0, 0, 9, 6], [12, -15, 8, 7]], loai: ['cay', 'hoa', 'chuoi'] }), K.nhaNgoi(12, -15), K.cay('cay', -6.5, -3, { seed: 411, scale: 1.1 }), K.dat('chauSen', -5, 8), K.dat('chauSen', 5.5, 8.6), K.dat('boCau', 5, 4.5));
F.life.fallers({ count: 18, cut: 'leaf', colors: ['#e9a6ac', '#fbeee0', '#c99a48'], size: [0.18, 0.28], land: 8 });
F.life.flyers({ count: 8, colors: ['#fff6e0', '#f6c64a', '#ef9a7c'], anchors: K.VI_TRI_HOA.slice(0, 14), roam: 1.4 });

// 3. Nhân vật và hình theo câu
F.hien(0.5, [K.nongDan({ tay: 'vay' }, 0, 1.5), K.nguoi({ kieu: 'nu', tay: 'chap' }, 3, 2.2)]);

// 4. Máy quay: mỗi câu một góc
F.may(MOC.cau.map((c, k) => ({ cau: c.i, nhin: [[0, 3 + (k % 2), 0], [0.6, 3, 0.5]], goc: k % 2 ? [0.16, -0.04] : [-0.16, 0.04], chuc: [41, 39], xa: k === 0 ? [60, 46] : k === MOC.cau.length - 1 ? [42, 58] : [44, 38], net: [0, 3, 1] })));
F.nhac('vui');
F.chay();
