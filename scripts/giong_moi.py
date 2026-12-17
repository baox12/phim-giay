"""giong_moi.py <ten> <ghi-am ...>: tạo mẫu giọng từ bản thu sạch (nên từ 1 phút trở lên, một người nói, không nhạc nền)."""
import sys
import numpy as np, librosa
import chung as c
ten, fs = sys.argv[1], sys.argv[2:]; v, emb = c.may_doc(); N = 7 * c.SR
y = np.concatenate([librosa.load(f, sr=c.SR, mono=True)[0] for f in fs]); y = y / abs(y).max() * 0.9
sp = np.concatenate([y[a:b] for a, b in librosa.effects.split(y, top_db=38, frame_length=4800, hop_length=1200)])
if len(sp) < N: sys.exit('LỖI: cần ít nhất 7 giây tiếng nói, nên có từ 1 phút')
doan = [sp[k:k + N] for k in range(0, len(sp) - N + 1, N)]; E = [emb(d) for d in doan]; m = np.mean(E, 0); g = [c.cos(e, m) for e in E]
if min(g) < 0.45: print(f'CHÚ Ý: có đoạn khác giọng hẳn (giống {min(g):.2f}); kiểm tra lại có phải một người nói và không có nhạc nền')
import tempfile, os, soundfile as sf
f = os.path.join(tempfile.mkdtemp(), 'mau.wav'); sf.write(f, doan[int(np.argmax(g))], c.SR)
d = c.NHA / 'giong'; d.mkdir(parents=True, exist_ok=True); np.savez(d / f'{ten}.npz', emb=m, codes=v.encode_reference(f, denoise=False)[1]); os.remove(f)
print(f'Đã lưu giọng "{ten}" ({len(sp) / c.SR:.0f} s tiếng nói) ở {d}. Dùng: doc <thu-muc> --giong {ten}')
