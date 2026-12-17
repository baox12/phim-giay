"""Phần dùng chung: giọng mẫu, nhận dạng, khớp chữ."""
import os, pathlib, re, difflib, unicodedata
import numpy as np, librosa
SR = 48000; GOC = pathlib.Path(__file__).resolve().parent.parent
NHA = pathlib.Path(os.environ.get('PHIM_GIAY_HOME', pathlib.Path.home() / '.phim-giay'))
chu = lambda s: re.sub(r'[^\w ]', ' ', unicodedata.normalize('NFC', s.lower())).split()
cos = lambda a, b: float(a @ b / np.linalg.norm(a) / np.linalg.norm(b))
def tim_giong(ten):
    ds = [NHA / 'giong' / f'{ten}.npz', GOC / 'giong' / f'{ten}.npz', pathlib.Path(ten)]
    for f in ds:
        if f.is_file(): return f
    co = sorted({f.stem for d in (NHA / 'giong', GOC / 'giong') if d.is_dir() for f in d.glob('*.npz')})
    raise SystemExit(f'LỖI: không có giọng "{ten}". Đang có: {", ".join(co)}')
def may_doc():
    from vieneu import Vieneu
    v = Vieneu(); enc = v.engine._ensure_speaker_encoder()
    return v, lambda y: np.asarray(enc.embed(y.astype(np.float32), SR)).reshape(-1)
def may_nghe():
    from faster_whisper import WhisperModel
    return WhisperModel('large-v3-turbo', device='cpu', compute_type='int8')
def nghe(w, y, sr, **k): return list(w.transcribe(librosa.resample(y, orig_sr=sr, target_sr=16000) if sr != 16000 else y, language='vi', **k)[0])
def khop(a, b): return difflib.SequenceMatcher(None, ''.join(chu(a)), ''.join(chu(b)), autojunk=False).ratio()
