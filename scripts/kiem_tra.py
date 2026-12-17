"""bang: ghép ảnh thử thành một bảng; phim: kiểm tra bản xuất (kích thước, âm lượng, nghe lại lời, bảng hình)."""
import sys, json, subprocess, pathlib, re
import numpy as np
from PIL import Image, ImageDraw
def bang(ds, ra, cot=5, rong=380):
    cao = rong * 16 // 9; W = Image.new('RGB', (cot * (rong + 8), -(-len(ds) // cot) * (cao + 26)), 'white'); d = ImageDraw.Draw(W)
    for i, (im, ten) in enumerate(ds): x, y = i % cot * (rong + 8), i // cot * (cao + 26); W.paste(im.convert('RGB').resize((rong, cao)), (x, y)); d.text((x + 4, y + cao + 6), ten, fill='black')
    W.save(ra, quality=88); print('Bảng hình:', ra)
viec, p = sys.argv[1], pathlib.Path(sys.argv[2])
if viec == 'bang': bang([(Image.open(p / 'frames' / f'{n}.png'), f'{t} s') for n, t in (x.split('=') for x in sys.argv[3:])], p / 'frames/bang.jpg')
else:
    f = sys.argv[3]; o = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', f], capture_output=True, check=True).stdout); v = next(s for s in o['streams'] if s['codec_type'] == 'video'); dai = float(o['format']['duration'])
    e = subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True).stderr.decode('utf-8', 'replace')
    print(f'{f}\n{v["width"]}x{v["height"]}, {dai:.1f} s, {int(o["format"]["size"]) / 1048576:.0f} MB, âm lượng {re.findall(r"I:\s+(-?[\d.]+) LUFS", e)[-1]} LUFS, đỉnh {re.findall(r"Peak:\s+(-?[\d.]+)", e)[-1]} dBFS')
    import chung as c, io
    y = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-vn', '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
    nghe = ' '.join(s.text.strip() for s in c.nghe(c.may_nghe(), y, 16000)); goc = ' '.join(x['text'] for x in json.loads((p / 'moc.json').read_text(encoding='utf-8'))['cau'])
    print(f'Nghe lại bản cuối, đúng {c.khop(goc, nghe) * 100:.0f}% chữ: {nghe}')
    n = min(30, int(dai)); bang([(Image.open(io.BytesIO(subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t), '-i', f, '-frames:v', '1', '-vf', 'scale=380:-1', '-f', 'image2pipe', '-c:v', 'png', '-'], capture_output=True, check=True).stdout)), f'{t:.1f} s') for t in np.linspace(0.3, dai - 0.3, n).round(1)], p / 'frames/kiem-tra.jpg', cot=6, rong=230)
