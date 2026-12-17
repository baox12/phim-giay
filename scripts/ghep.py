"""Ghép các câu thành giong.wav, moc.js/moc.json (mốc từng câu, từng chữ) và phu-de.ass."""
import sys, os, json, re, subprocess, pathlib, difflib
import numpy as np, librosa, soundfile as sf
import chung as c
SR = c.SR; D = pathlib.Path(sys.argv[1]); dai = float(sys.argv[2]); cau = json.loads((D / 'giong/cau.json').read_text(encoding='utf-8')); w = c.may_nghe()
DAU, NGHI, CUOI = 0.45, 0.26, 1.25; toc = 1.0
if dai:                                                     # đổi tốc độ đọc nhẹ để vừa thời lượng, không quá mức nghe tự nhiên
    doc = sum(x['dur'] for x in cau); con = dai - DAU - CUOI - NGHI * (len(cau) - 1); toc = min(1.12, max(0.94, doc / max(1, con)))
    if not 0.94 <= doc / max(1, con) <= 1.12: print(f'CHÚ Ý: kịch bản đọc tự nhiên dài khoảng {doc + DAU + CUOI + NGHI * (len(cau) - 1):.0f} s, không ép vừa {dai:.0f} s được; nên thêm hoặc bớt chữ')
def canh(words, ws, d):
    """mốc đầu của từng chữ trong kịch bản: khớp với chữ nghe được, chữ nghe nhầm thì nội suy"""
    a, b = [''.join(c.chu(x)) for x in words], [''.join(c.chu(x.word)) for x in ws]; t = [None] * len(a)
    for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        if tag == 'equal' or (tag == 'replace' and i2 - i1 == j2 - j1):
            for k in range(i2 - i1): t[i1 + k] = ws[j1 + k].start
    if t[0] is None: t[0] = 0.0
    co = [i for i, x in enumerate(t) if x is not None] + [len(t)]; moc = {i: t[i] for i in co[:-1]} | {len(t): d}
    for p, q in zip(co, co[1:]):
        for i in range(p + 1, q): t[i] = moc[p] + (moc[q] - moc[p]) * (i - p) / (q - p)
    return t
def cum_chu(text):
    """chia phụ đề theo dấu phẩy, mỗi cụm tối đa khoảng 34 ký tự; vế quá dài thì chia đôi hai dòng"""
    ra = []
    for p in [x.strip() for x in re.findall(r'[^,;:]+[,;:]?', text) if x.strip()]:
        if ra and len(ra[-1]) + len(p) < 34: ra[-1] += ' ' + p
        else: ra.append(p)
    return ra
def hai_dong(s):
    if len(s) <= 25: return s
    v = s.split(); k = min(range(1, len(v)), key=lambda i: abs(len(' '.join(v[:i])) - len(' '.join(v[i:]))) - (6 if v[i - 1][-1] in ',;:' else 0)); return ' '.join(v[:k]) + r'\N' + ' '.join(v[k:])
t, parts, out, cum, tu = DAU, [np.zeros(int(DAU * SR), np.float32)], [], [], []
for x in cau:
    f = D / f'giong/cau{x["i"]:02}.wav'
    y = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-af', f'atempo={toc:.4f}', '-ar', str(SR), '-ac', '1', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).copy()
    y *= 0.1 / np.sqrt(np.mean(y[np.abs(y) > .01] ** 2)); d = len(y) / SR
    words = x['text'].split(); st = canh(words, [q for s in c.nghe(w, y, SR, word_timestamps=True) for q in s.words], d)
    tu += [{'i': x['i'], 't': round(t + a, 2), 'w': b} for a, b in zip(st, words)]; k = 0; ds = cum_chu(x['text']); moc = []
    for p in ds: moc.append(st[k]); k += len(p.split())
    moc = [0.0] + moc[1:] + [d + .15]
    cum += [{'t0': round(t + moc[j], 2), 't1': round(t + moc[j + 1], 2), 'text': hai_dong(p.rstrip(',;:'))} for j, p in enumerate(ds)]
    out.append({'i': x['i'], 't0': round(t, 3), 't1': round(t + d, 3), 'text': x['text']}); n = int(NGHI * SR); parts += [y, np.zeros(n, np.float32)]; t += d + n / SR
dur = round(out[-1]['t1'] + CUOI, 1); y = np.concatenate(parts); y = np.pad(y, (0, max(0, int(dur * SR) - len(y))))[:int(dur * SR)]
sf.write(D / 'giong.wav', y / max(1, abs(y).max() / .95), SR); J = {'dur': dur, 'cau': out, 'tu': tu}
(D / 'moc.json').write_text(json.dumps({**J, 'cum': cum}, ensure_ascii=False, indent=1), encoding='utf-8'); (D / 'moc.js').write_text('export default ' + json.dumps(J, ensure_ascii=False) + ';\n', encoding='utf-8')
font = 'Segoe UI Black' if os.name == 'nt' else 'Be Vietnam Pro Black'; g = lambda s: f'{int(s // 3600)}:{int(s // 60 % 60):02}:{s % 60:05.2f}'
(D / 'phu-de.ass').write_text(f'''[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: P,{font},66,&H00DDF4FF,&H00DDF4FF,&H0014243A,&H8014243A,0,0,0,0,100,100,0,0,1,6,2,2,120,150,405,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
''' + '\n'.join(f'Dialogue: 0,{g(q["t0"])},{g(q["t1"])},P,,0,0,0,,{q["text"]}' for q in cum) + '\n', encoding='utf-8')
print(f'Phim dài {dur} s (tốc độ đọc x{toc:.2f})'); [print(f'câu {q["i"]:2}: {q["t0"]:6.2f} - {q["t1"]:6.2f}  {q["text"]}') for q in out]
