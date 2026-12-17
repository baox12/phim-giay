// Bộ dựng phim: mốc câu đọc, cắt cảnh, hiện/ẩn nhóm hình, trời mưa, sự sống, nhạc. Xem tham-khao/viet-canh.md
import { createLife } from 'papercraft/lib/paper-life.js';
import { polarCameraPos, checkContinuity } from 'papercraft/lib/paper-motion.js';
import { renderScoreOffline } from 'papercraft/lib/paper-music.js';

const MUA = { key: '#c3cfd6', ki: 2.5, dir: [-0.8, 0.62, 0.5], fill: '#8fa3b4', fi: 0.9, sky: '#b6c5cc', skyG: '#6f665c', si: 0.8, leak: '#4a4a50', post: { exposure: 1.0, tint: [0.97, 1.0, 1.03], saturation: 0.82, haze: '#a9b6b8' } };
const Am = [45, 52, 57, 60], F_ = [41, 48, 53, 57], Dm = [38, 45, 50, 53], E_ = [40, 47, 52, 55], C_ = [36, 43, 48, 52], G_ = [43, 50, 55, 59], D_ = [38, 45, 50, 54];
const B = (chord, ...m) => ({ beats: 4, chord, melody: m, bass: [[0, chord[0] - 12 < 24 ? chord[0] : chord[0] - 12, 0.28]] });
const NHAC = {
  // ấm, sáng: giới thiệu, kể chuyện vui
  vui: { bpm: 80, bars: [B(G_, [0, 62, .6], [1.5, 67, .6]), B(E_, [0, 64, .5], [2, 62, .5]), B(C_, [0, 64, .6], [2, 60, .5]), B(G_, [0, 62, .6], [2, 59, .5]), B(E_, [0, 67, .6], [1.5, 69, .6]), B(C_, [0, 71, .7], [2, 67, .6]), B(G_, [0, 71, .6], [1, 69, .5], [2, 67, .6]), B(D_, [0, 69, .6], [2, 66, .5]), B(C_, [0, 67, .6], [2, 72, .6]), B(G_, [0, 71, .7], [2, 74, .6])] },
  // trầm: nêu vấn đề, cảnh báo
  tram: { bpm: 76, bars: [B(Am, [0, 64, .6], [2, 60, .5]), B(F_, [0, 57, .5], [2.5, 60, .5]), B(Dm, [0, 62, .6], [2, 57, .5]), B(E_, [0, 59, .5], [3, 55, .4]), B(Am, [0, 60, .6], [1.5, 64, .5]), B(F_, [0, 60, .5], [2, 57, .5]), B(G_, [0, 59, .6], [2, 62, .6])] },
  // sáng dần: giải pháp, kết
  sang: { bpm: 76, bars: [B(C_, [0, 64, .7], [1.5, 67, .6]), B(G_, [0, 62, .6], [2, 67, .6]), B(Am, [0, 64, .6], [2, 69, .6]), B(F_, [0, 65, .6], [2, 69, .6]), B(C_, [0, 67, .7], [1, 69, .6], [2, 72, .7]), B(G_, [0, 71, .6], [2, 67, .6])] },
};

export function taoPhim(H, MOC) {
  const T = [0, ...MOC.cau.map((c) => c.t0)], E = [0, ...MOC.cau.map((c) => c.t1)], DUR = MOC.dur, N = MOC.cau.length;
  const cut = (i) => (i <= 1 ? 0 : T[i] - 0.12);                                      // cắt cảnh ngay trước câu i
  const sach = (s) => s.toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}]/gu, '');
  /** giây mà chữ `chu` của câu i được đọc (lan: lần xuất hiện thứ mấy trong câu) */
  const tu = (i, chu, lan = 1) => { const q = MOC.tu.filter((x) => x.i === i && sach(x.w) === sach(chu)); if (q.length < lan) throw new Error(`câu ${i} không có chữ "${chu}" (có: ${MOC.tu.filter((x) => x.i === i).map((x) => x.w).join(' ')})`); return q[lan - 1].t; };
  const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 5, wind: [0.8, 0.35] });
  const AN = new Set(), mo = [], buoc = []; let mua = null, cauMua = [], may = [], dsCanh = [];
  const tai = (t, f) => H.cue(Math.max(0.02, t), f), mang = (x) => (Array.isArray(x) ? x : [x]);
  const hienNgay = (ds, tre = 0, cach = 0.09) => mang(ds).forEach((h, i) => { h.group.visible = true; h.set(1, tre + i * cach); });
  const anNgay = (ds) => mang(ds).forEach((h) => { h.group.visible = false; h.reset(0); });
  const ez = (u) => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };
  const P = { T, E, DUR, N, cut, tu, life,
    /** hình có sẵn từ đầu phim, bật lên lúc mở màn (cây, nhà, bụi...) */
    mo: (...ds) => { mo.push(...ds.flat()); },
    /** hình bật lên ở giây t (trước đó giấu), tự ẩn ở giây den nếu có */
    hien: (t, ds, { den = null, tre = 0, cach = 0.09 } = {}) => { mang(ds).forEach((h) => AN.add(h)); tai(t, () => { hienNgay(ds, tre, cach); H.recordFlap({ size: 0.6, up: true, pan: 0 }); }); if (den !== null) tai(den, () => anNgay(ds)); },
    /** gập hình a xuống rồi bật hình b lên đúng chỗ đó */
    doi: (t, a, b) => { mang(b).forEach((h) => AN.add(h)); tai(t, () => mang(a).forEach((h) => H.fold(h, false))); tai(t + 0.62, () => { anNgay(a); hienNgay(b); }); },
    /** nhãn (kit.nhan) lật ra ở giây t */
    nhan: (t, n) => buoc.push((s) => n.hien(s - t)),
    /** bắn giấy vụn/lá/giọt: B = P.bui(...), rồi P.ban(t, B, [x,y,z], opts) */
    bui: (o) => life.bursts({ capacity: 200, cut: 'leaf', colors: ['#e9a6ac', '#fff4e6', '#d9a441'], size: [0.16, 0.26], gravity: 0.4, drag: 1.5, ...o }),
    ban: (t, b, vt, o = {}) => tai(t, () => b.spawn(vt, { count: 60, speed: [1.5, 4], upBoost: 1, life: [2, 3], ...o })),
    /** lặp f(k) đều đặn trong khoảng t0..t1 (phun thuốc, tia lửa, lá rụng) */
    lap: (t0, t1, moi, f) => { for (let t = t0, k = 0; t < t1; t += moi, k++) { const n = k; tai(t, () => f(n)); } },
    /** các câu có mưa (trời tối lại, mưa rơi) */
    mua: (...cau) => { cauMua = cau; mua = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 9, wind: [0.9, 0.2] }); mua.fallers({ count: 2600, cut: 'streak', streak: true, colors: ['#f2fafb', '#d3e6ec'], size: [0.34, 0.5], fall: [10, 12], sway: 0, wind: 2.2, land: 0.05 }); },
    /** các cảnh máy quay, theo thứ tự. {cau | luc, nhin:[[x,y,z],[x,y,z]], goc:[a,b], chuc:[a,b], xa:[a,b], net:[x,y,z], tu, den} */
    may: (ds) => { may = ds.map((s) => { const n = Array.isArray(s.nhin[0]) ? s.nhin : [s.nhin, s.nhin]; const hai = (v, d) => (v === undefined ? d : Array.isArray(v) ? v : [v, v]); return { ...s, bd: s.luc ?? cut(s.cau), nhin: n, goc: hai(s.goc, [-0.14, 0.05]), chuc: hai(s.chuc, [40, 39]), xa: hai(s.xa, [44, 40]), net: s.net ?? n[1] }; }); if (may[0].bd > 0) throw new Error('cảnh đầu phải bắt đầu từ câu 1'); dsCanh = may.map((s) => s.bd); for (let i = 1; i < dsCanh.length; i++) if (dsCanh[i] <= dsCanh[i - 1]) throw new Error('cảnh ' + (i + 1) + ' không đi sau cảnh trước'); },
    /** nhạc: 'vui' | 'tram' | 'sang' hoặc {tram: hết câu n, sang: phần còn lại} qua P.nhac('tram', 5, 'sang') */
    nhac: (a = 'vui', hetCau = null, b = 'sang') => { const A = NHAC[a], o = 240 / A.bpm, tong = Math.ceil((DUR + 1) / o), doan = hetCau ? Math.max(1, Math.round(E[hetCau] / o)) : tong, bars = []; for (let i = 0; i < tong; i++) bars.push(i < doan ? A.bars[i % A.bars.length] : NHAC[b].bars[(i - doan) % NHAC[b].bars.length]);
      const S = { bpm: A.bpm, gain: 0.55, wet: 0.35, reverbDuration: 2.7, seed: 9, fadeOut: 1.4, bars }; H.setMusicRenderer((sec, sr, from) => renderScoreOffline(S, sec, { sampleRate: sr, from })); },
    chay: () => {
      const so = (t) => { let i = 0; while (i + 1 < may.length && t >= may[i + 1].bd) i++; return i; };
      const cam = (t) => { const i = so(t), S = may[i], bd = S.tu ?? S.bd, kt = S.den ?? (i + 1 < may.length ? may[i + 1].bd : DUR - 0.4), u = ez((t - bd) / (kt - bd)), m = (p) => p[0] + (p[1] - p[0]) * u, tgt = S.nhin[0].map((v, k) => v + (S.nhin[1][k] - v) * u), azim = m(S.goc), pitchDeg = m(S.chuc), dist = m(S.xa);
        return { tgt, yaw: azim, dist, pitchDeg, foc: S.net === 'theo' ? tgt : S.net, pos: polarCameraPos({ target: tgt, azim, pitchDeg, dist, time: t, drift: 0.12 }) }; };
      const chk = checkContinuity(cam, { duration: DUR, fps: 30, cuts: dsCanh.slice(1) }); if (!chk.ok) console.warn('máy quay bị giật', JSON.stringify(chk.issues).slice(0, 300));
      const cauLuc = (t) => { let i = 1; while (i < N && t >= cut(i + 1)) i++; return i; };
      H.setCameraController((t, dt, ctx) => { const c = cam(t); ctx.target.set(...c.tgt); ctx.camera.position.set(...c.pos); ctx.camera.lookAt(ctx.target); ctx.setFocus(...c.foc); ctx.fitShadow(ctx.lights, ctx.target); if (mua) { const m = cauMua.includes(cauLuc(t)); H.mixMood('day', m ? MUA : 'day', m ? 1 : 0); } });
      H.onStep((t, dt) => { life.update(dt, H.target); if (mua) { mua.group.visible = cauMua.includes(cauLuc(t)); mua.update(dt, H.target); } for (const f of buoc) f(t); });
      const veDau = () => { for (const h of AN) h.group.visible = false; life.reset(H.target); if (mua) mua.reset(H.target); for (const f of buoc) f(0); }; H.onRestart(veDau); veDau();
      const S = may[0].nhin[1]; H.cue(0.02, () => { for (const h of mo) h.set(1, Math.min(0.8, Math.hypot(h.x - S[0], h.z - S[2]) * 0.016) + h.jit * 4); H.recordFlap({ size: 0.8, up: true, pan: 0 }); });
      H.start();
    } };
  return P;
}
