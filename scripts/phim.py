#!/usr/bin/env python3
"""Làm phim giấy có lồng tiếng từ kịch bản.

  python phim.py cai-dat                      cài môi trường giọng đọc + máy dựng (một lần)
  python phim.py tao <thu-muc>                tạo dự án mới (khung phim + scene.js mẫu + kich-ban.txt trống)
  python phim.py doc <thu-muc> [--giong ten] [--cau 2,4]   đọc kịch bản thành tiếng, từng câu
  python phim.py ghep <thu-muc> [--dai 30]    ghép câu, tạo mốc thời gian + phụ đề (--dai: ép về số giây này)
  python phim.py anh <thu-muc> [giây ...]     chụp ảnh thử (bỏ trống: giữa mỗi câu), xem frames/bang.jpg
  python phim.py xuat <thu-muc>               quay phim, trộn giọng + nhạc, gắn phụ đề, kiểm tra -> <thu-muc>/<ten>.mp4
  python phim.py giong-moi <ten> <ghi-am>     tạo mẫu giọng riêng từ bản thu sạch, có sự đồng ý của người nói
"""
import argparse, json, os, pathlib, platform, shutil, subprocess, sys
for s in (sys.stdout, sys.stderr):
    try: s.reconfigure(encoding='utf-8', errors='replace')
    except Exception: pass
GOC = pathlib.Path(__file__).resolve().parent.parent
NHA = pathlib.Path(os.environ.get('PHIM_GIAY_HOME', pathlib.Path.home() / '.phim-giay'))
WIN = os.name == 'nt'
PY = NHA / 'venv' / ('Scripts/python.exe' if WIN else 'bin/python')
MOI = {**os.environ, 'PYTHONIOENCODING': 'utf-8', 'PYTHONUTF8': '1', 'PYTHONWARNINGS': 'ignore', 'HF_HUB_DISABLE_SYMLINKS_WARNING': '1', 'PHIM_GIAY_HOME': str(NHA)}

def dung(msg): raise SystemExit('LỖI: ' + msg)
def chay(cmd, **k):
    r = subprocess.run([str(c) for c in cmd], env=MOI, **k)
    if r.returncode: raise SystemExit(r.returncode)
def py(ten, *a): can_moi_truong(); chay([PY, GOC / 'scripts' / ten, *a])
def can_moi_truong():
    if not PY.exists(): dung('chưa cài môi trường. Chạy: python "%s" cai-dat' % pathlib.Path(__file__).resolve())
def du_an(p):
    p = pathlib.Path(p).resolve()
    if not (p / 'kich-ban.txt').exists(): dung(f'{p} không phải dự án phim giấy (thiếu kich-ban.txt). Tạo bằng: phim.py tao <thu-muc>')
    return p
def moc(p):
    f = p / 'moc.json'
    if not f.exists(): dung('chưa có moc.json, chạy "doc" rồi "ghep" trước')
    return json.loads(f.read_text(encoding='utf-8'))

def cai_dat(a):
    thieu = [x for x in ('uv', 'ffmpeg', 'ffprobe') if not shutil.which(x)]
    if thieu:
        cach = {'Windows': 'winget install astral-sh.uv Gyan.FFmpeg', 'Darwin': 'brew install uv ffmpeg'}.get(platform.system(), 'cài uv (https://docs.astral.sh/uv) và ffmpeg bằng trình quản lý gói của máy')
        dung(f'máy chưa có: {", ".join(thieu)}. Cài bằng: {cach}  rồi mở lại cửa sổ lệnh.')
    NHA.mkdir(parents=True, exist_ok=True)
    if not PY.exists(): chay(['uv', 'venv', '--python', '3.12', NHA / 'venv'])
    chay(['uv', 'pip', 'install', '--python', PY, '-r', GOC / 'scripts/requirements.txt'])
    thu = 'from playwright.sync_api import sync_playwright as s\nwith s() as p: p.chromium.launch(channel="chrome", headless=True).close()'
    if subprocess.run([str(PY), '-c', thu], env=MOI, capture_output=True).returncode:
        print('Không thấy Chrome, tải Chromium...'); chay([PY, '-m', 'playwright', 'install', 'chromium'])
    print('Tải model giọng đọc và nhận dạng tiếng nói (lần đầu khoảng 2-3 GB)...')
    py('doc.py', '--tai-model'); print('XONG. Đã sẵn sàng làm phim.')

def tao(a):
    p = pathlib.Path(a.thu_muc).resolve()
    if p.exists() and any(p.iterdir()): dung(f'{p} đã có file, chọn tên khác')
    shutil.copytree(GOC / 'khung', p, dirs_exist_ok=True); (p / 'kich-ban.txt').write_text('', encoding='utf-8')
    print(f'Đã tạo {p}\nTiếp: ghi kịch bản vào kich-ban.txt (mỗi dòng một câu), rồi chạy "doc".')

def anh(a):
    p = du_an(a.thu_muc); m = moc(p); can_moi_truong()
    giay = a.giay or [round((c['t0'] + c['t1'] * 2) / 3, 2) for c in m['cau']]
    ten = [f's{i:02}' for i in range(1, len(giay) + 1)]
    chay([PY, '-I', GOC / 'scripts/papercraft/capture.py', p, *[f'{n}:time={t}' for n, t in zip(ten, giay)], '--size', 'reel'])
    py('kiem_tra.py', 'bang', p, *[f'{n}={t}' for n, t in zip(ten, giay)])

def xuat(a):
    p = du_an(a.thu_muc); d = moc(p)['dur']; ra = p / f'{p.name}.mp4'; can_moi_truong()
    if not a.chi_tron:
        chay([PY, '-I', GOC / 'scripts/papercraft/capture.py', p, f'film:timeline={d},30', '--size', 'reel', '--audio'])
    if not (p / 'frames/film.mp4').exists(): dung('không quay được phim (thiếu frames/film.mp4)')
    loc = (f'[0:v]ass=phu-de.ass:fontsdir=fonts,format=yuv420p[v];[1:a]aresample=48000,aformat=channel_layouts=stereo,loudnorm=I=-16:TP=-2:LRA=7,aresample=48000,apad,atrim=0:{d},asplit[g1][g2];'
           '[0:a]aresample=48000,volume=-7dB[m];[m][g1]sidechaincompress=threshold=0.03:ratio=5:attack=40:release=500[n];[n][g2]amix=inputs=2:normalize=0,loudnorm=I=-14.5:TP=-1.5:LRA=8,aresample=48000[a]')
    chay(['ffmpeg', '-v', 'error', '-y', '-i', 'frames/film.mp4', '-i', 'giong.wav', '-filter_complex', loc, '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-crf', '20', '-preset', 'medium',
          '-pix_fmt', 'yuv420p', '-r', '30', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-t', d, ra], cwd=p)
    py('kiem_tra.py', 'phim', p, ra)

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); sp = ap.add_subparsers(dest='lenh', required=True)
    sp.add_parser('cai-dat')
    q = sp.add_parser('tao'); q.add_argument('thu_muc')
    q = sp.add_parser('doc'); q.add_argument('thu_muc'); q.add_argument('--giong', default='mac-dinh'); q.add_argument('--cau', default='')
    q = sp.add_parser('ghep'); q.add_argument('thu_muc'); q.add_argument('--dai', type=float, default=0)
    q = sp.add_parser('anh'); q.add_argument('thu_muc'); q.add_argument('giay', nargs='*', type=float)
    q = sp.add_parser('xuat'); q.add_argument('thu_muc'); q.add_argument('--chi-tron', action='store_true', help='dùng lại frames/film.mp4, chỉ trộn tiếng và phụ đề')
    q = sp.add_parser('giong-moi'); q.add_argument('ten'); q.add_argument('ghi_am', nargs='+')
    a = ap.parse_args()
    if a.lenh == 'doc': py('doc.py', du_an(a.thu_muc), '--giong', a.giong, *(['--cau', a.cau] if a.cau else []))
    elif a.lenh == 'ghep': py('ghep.py', du_an(a.thu_muc), str(a.dai))
    elif a.lenh == 'giong-moi': py('giong_moi.py', a.ten, *a.ghi_am)
    else: {'cai-dat': cai_dat, 'tao': tao, 'anh': anh, 'xuat': xuat}[a.lenh](a)
if __name__ == '__main__': main()
