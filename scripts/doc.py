"""Đọc kich-ban.txt từng câu: mỗi câu đọc nhiều lần, giữ bản đúng chữ và giống giọng mẫu nhất."""
import argparse, json, pathlib, sys
import numpy as np, librosa, soundfile as sf
import chung as c, giong_nam
ap = argparse.ArgumentParser(); ap.add_argument('du_an', nargs='?'); ap.add_argument('--giong', default='mac-dinh'); ap.add_argument('--cau', default=''); ap.add_argument('--tai-model', action='store_true'); a = ap.parse_args()
v, emb = c.may_doc(); w = c.may_nghe()
if a.tai_model: print('model đã sẵn sàng'); sys.exit()
p = pathlib.Path(a.du_an); out = p / 'giong'; out.mkdir(exist_ok=True)
z = np.load(c.tim_giong(a.giong)); m = z['emb']; giong = {'speaker_emb': m.reshape(1, -1) if np.asarray(next(iter(v._preset_voices.values()))['speaker_emb']).ndim == 2 else m, 'codes': z['codes']}
giong['speaker_emb'] = giong['speaker_emb'].astype(np.float32)
if 'mien_nam' not in z or bool(z['mien_nam']): giong_nam.bat()
cau = [l.strip() for l in (p / 'kich-ban.txt').read_text(encoding='utf-8-sig').splitlines() if l.strip()]
if not cau: sys.exit('LỖI: kich-ban.txt đang trống')
chi = {int(x) for x in a.cau.split(',') if x}; res, kem = [], []
for i, t in enumerate(cau, 1):
    f = out / f'cau{i:02}.wav'
    if chi and i not in chi:
        if not f.exists(): sys.exit(f'LỖI: câu {i} chưa được đọc lần nào, chạy lại không kèm --cau')
        res.append({'i': i, 'text': t, 'dur': sf.info(f).duration}); continue
    best = None
    for k in range(8 if chi else 4):
        y = np.asarray(v.infer(t, voice=giong, temperature=0.7), np.float32); iv = librosa.effects.split(y, top_db=40)
        if not len(iv): continue
        y = y[max(0, iv[0][0] - 1400):iv[-1][1] + 2400]; h = ' '.join(s.text for s in c.nghe(w, y, c.SR, beam_size=5)).strip(); d, s = c.khop(t, h), c.cos(emb(y), m)
        if best is None or d + 0.5 * s > best[0]: best = (d + 0.5 * s, d, s, y, h)
    if best is None: sys.exit(f'LỖI: câu {i} không đọc được')
    _, d, s, y, h = best; sf.write(f, y, c.SR); res.append({'i': i, 'text': t, 'dur': len(y) / c.SR})
    if d < 0.9: kem.append(i)
    print(f'{i:2} {len(y) / c.SR:5.2f}s đúng chữ {d:.2f} giống giọng {s:.2f} | nghe ra: {h}', flush=True)
(out / 'cau.json').write_text(json.dumps(res, ensure_ascii=False, indent=1), encoding='utf-8')
print(f'Tổng {sum(r["dur"] for r in res):.1f} s, {len(cau)} câu.' + (f' Nên đọc lại hoặc đổi chữ các câu: {",".join(map(str, kem))}' if kem else ''))
