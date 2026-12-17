"""Đọc theo âm miền Nam: sửa chuỗi âm vị (vốn theo giọng Bắc) trước khi đưa vào model.
   d/gi -> j, (tùy chọn) v -> j, ngã -> hỏi, -n -> -ng và -t -> -c sau các nguyên âm miền Nam nhập lại."""
import re
import vieneu.v3turbo as vt

_goc = vt._phonemize
NUC = r'(aː|yə|iɛ|uə|uo|a|ɛ|u|ə(?!ː))'          # an, ăn, ân, ươn, iên, uôn, en, un (giữ in, ên, ơn, on, ôn)
TONE = r'([0-9ɜ]?)'

def nam(ph, v_thanh_d=False):
    out = []
    for w in ph.split(' '):
        w = re.sub(r'^([ˈˌ]?)z', r'\1j', w)
        if v_thanh_d:
            w = re.sub(r'^([ˈˌ]?)v', r'\1j', w)
        w = w.replace('5', '4')
        w = re.sub(NUC + TONE + r'n(?![a-zɐ-ʯ])', r'\1\2ŋ', w)
        w = re.sub(NUC + TONE + r't̪(?![a-zɐ-ʯˈˌ])', r'\1\2c', w)
        out.append(w)
    return ' '.join(out)

def bat(v_thanh_d=False):
    vt._phonemize = lambda c, d=None: nam(_goc(c, d), v_thanh_d)

def tat():
    vt._phonemize = _goc
