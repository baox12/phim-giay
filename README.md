# Phim giấy

Skill cho [Claude Code](https://claude.com/claude-code): đưa một kịch bản tiếng Việt, nhận lại video dọc 9:16 phong cách giấy pop-up, có giọng đọc miền Nam, phụ đề và nhạc nền.

![Cảnh trong các phim làm bằng skill này](anh/mau.jpg)

Giọng đọc và dựng hình chạy ngay trên máy bạn, không cần khoá API, không tốn phí dịch vụ giọng nói. Chỉ cần tài khoản Claude để chạy Claude Code.

## Cài đặt

**1. Cài công cụ nền** (bỏ qua thứ đã có): Claude Code, Git, Python 3.10 trở lên, Google Chrome, uv, ffmpeg.

Windows (PowerShell):

```powershell
winget install Git.Git Python.Python.3.12 Google.Chrome astral-sh.uv Gyan.FFmpeg
```

macOS:

```bash
brew install git python uv ffmpeg && brew install --cask google-chrome
```

Mở lại cửa sổ lệnh sau khi cài.

**2. Tải skill về thư mục skill của Claude**

Windows (PowerShell):

```powershell
git clone https://github.com/baox12/phim-giay "$HOME\.claude\skills\phim-giay"
python "$HOME\.claude\skills\phim-giay\scripts\phim.py" cai-dat
```

macOS:

```bash
git clone https://github.com/baox12/phim-giay ~/.claude/skills/phim-giay
python3 ~/.claude/skills/phim-giay/scripts/phim.py cai-dat
```

Lệnh `cai-dat` tải khoảng 3-4 GB (thư viện, model giọng đọc, model nhận dạng tiếng nói), chỉ một lần.

## Dùng

Mở Claude Code trong thư mục bạn muốn để video, rồi gõ:

```
/phim-giay
Vào mùa mưa, vườn sầu riêng sợ nhất là ngập úng.
Nước đọng lâu, rễ nghẹt thở, cây héo dần.
Bà con khơi rãnh thoát nước, vun gốc cho cao.
Rễ khỏe thì cây khỏe, trái mới sai.
```

Claude tự chia câu, đọc, dựng cảnh theo từng câu, xem lại hình và xuất file MP4. Đưa mỗi chủ đề cũng được: `/phim-giay video 30 giây về cách ủ phân hữu cơ`.

Muốn sửa thì nói bằng lời: "cảnh 3 cho cây to hơn", "câu 2 đọc lại", "đổi nhạc vui hơn".

Nhớ xem và nghe lại trước khi đăng, nhất là số liệu và chữ chuyên môn, và bật nhãn nội dung AI của nền tảng.

## Dùng giọng của bạn

Thu từ 1 phút trở lên, một người nói, phòng yên, không nhạc nền. Rồi bảo Claude: "tạo giọng tên `giong-toi` từ file `ghi-am.mp3`", hoặc chạy:

```
python phim.py giong-moi giong-toi ghi-am.mp3
```

Giọng mới nằm trong máy bạn (`~/.phim-giay/giong`), không gửi đi đâu. Chỉ làm giọng của chính bạn hoặc người đã đồng ý.

## Đã thử trên đâu

Windows 11, card RTX 3050, Claude Code. macOS và Linux viết để chạy được nhưng **chưa thử**; gặp lỗi xin mở Issue. Máy không có card đồ hoạ rời vẫn dựng được nhưng chậm hơn.

## Cập nhật và gỡ

Cập nhật: `git pull` trong thư mục skill. Gỡ: xoá `~/.claude/skills/phim-giay` và `~/.phim-giay`.

## Giấy phép

Mã nguồn theo [MIT](LICENSE). **Riêng file giọng mẫu** có [điều kiện sử dụng riêng](giong/DIEU-KHOAN.md): không mạo danh, không lừa đảo, không bán lại. Phần dùng lại của người khác: [giay-phep/](giay-phep/README.md). Cảm ơn [papercraft](https://github.com/xikhar/papercraft) và [VieNeu-TTS](https://github.com/pnnbao97/VieNeu-TTS).
