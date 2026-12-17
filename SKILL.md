---
name: phim-giay
description: Dựng video dọc 9:16 (TikTok, Reels, Shorts) phong cách giấy pop-up papercraft từ một kịch bản tiếng Việt, tự lồng tiếng giọng miền Nam có sẵn, phụ đề, nhạc nền, xuất MP4. Dùng khi người dùng đưa kịch bản hoặc chủ đề và muốn làm phim giấy, video papercraft, video hoạt hình giấy có lồng tiếng, hoặc gõ /phim-giay. Vietnamese script to narrated paper pop-up vertical video.
---

# Phim giấy: kịch bản -> video có lồng tiếng

Người dùng đưa kịch bản (hoặc chỉ chủ đề). Bạn làm trọn từ đầu tới file MP4, không hỏi lại trừ khi thiếu kịch bản lẫn chủ đề. Trả lời bằng tiếng Việt.

Mọi bước máy móc nằm trong một lệnh. `SKILL` dưới đây là thư mục chứa file này:

```
python "SKILL/scripts/phim.py" <lenh> ...      (macOS/Linux: python3)
```

Lệnh `doc`, `anh`, `xuat` chạy vài chục giây tới vài phút: đặt timeout 600000 ms.

## Quy trình

0. **Cài một lần.** Nếu lệnh báo chưa cài môi trường: báo người dùng sẽ tải khoảng 3-4 GB, rồi chạy `cai-dat`. Thiếu `uv` hoặc `ffmpeg` thì đưa đúng lệnh cài mà chương trình in ra.
1. **Tạo dự án** trong thư mục làm việc của người dùng: `tao <ten-khong-dau>`. Tên thư mục cũng là tên file MP4.
2. **Kịch bản** vào `kich-ban.txt`, mỗi dòng một câu đọc.
   - Người dùng đã viết sẵn: giữ nguyên lời, chỉ tách dòng. Được bỏ ghi chú không đọc như "[0-3s]", "Hook:", mô tả cảnh.
   - Câu nên 6-14 chữ, có dấu phẩy chỗ lấy hơi. Mỗi câu là một cảnh; 30 giây khoảng 85-95 chữ, 8 câu.
   - Chỉ có chủ đề: tự viết, mở bằng câu móc trong 3 giây đầu, kết bằng lời mời nhẹ. Số liệu, bệnh, thuốc, lịch sử phải tra nguồn; không bịa; báo lại nguồn khi giao phim.
3. **Đọc**: `doc <thu-muc>`. Câu nào "đúng chữ" dưới 0.9 thì xem chữ nghe ra: đọc lại `--cau 2,5`, vẫn sai thì đổi từ đồng nghĩa (với lời người dùng viết thì báo lại chỗ đổi). Sai khác kiểu "thán/tháng", "rễ/dễ", "quầng/cuồng" là âm miền Nam, bỏ qua.
4. **Ghép**: `ghep <thu-muc> [--dai 30]`. In ra mốc từng câu. `moc.json` có mốc từng chữ.
5. **Dựng cảnh**: viết lại `scene.js` cho đúng nội dung từng câu. Đọc `tham-khao/viet-canh.md` và `tham-khao/bo-hinh.md` trước. `scene.js` mẫu chạy được ngay nhưng không bao giờ giao nguyên mẫu. Thứ chưa có trong bộ hình thì tự vẽ bằng `P2.drawnPiece` (cách vẽ ở cuối `bo-hinh.md`, ví dụ dài ở `vi-du/than-thu/scene.js`).
6. **Ảnh thử**: `anh <thu-muc>`, rồi xem `frames/bang.jpg`. Sửa tới khi đạt danh sách dưới. Chụp thêm giây bất kỳ: `anh <thu-muc> 3.2 7.5`.
7. **Xuất**: `xuat <thu-muc>`. Xem `frames/kiem-tra.jpg` và dòng "nghe lại bản cuối". Chỉ đổi phụ đề hoặc tiếng: `xuat <thu-muc> --chi-tron`.
8. **Giao**: đường dẫn MP4, độ dài, bảng giây/hình/lời, chỗ cần người dùng nghe lại (bạn không nghe được âm thanh), nguồn đã tra, và nhắc bật nhãn nội dung AI khi đăng.

## Đạt thì mới xuất

- Nhìn ảnh không có tiếng vẫn đoán được câu đang nói gì. Hai câu liền nhau khác góc máy hoặc khác trạm.
- Nhân vật chính ở nửa trên khung, không bị cắt mép, không bị cây che. Khoảng 1/5 khung quanh 75-80% chiều cao chỉ có nền, dành cho phụ đề.
- Biển chữ đọc được, đúng chính tả, bật lên đúng lúc giọng nhắc tới (`F.tu`).
- Không có thẻ nhìn cạnh mỏng như lưỡi dao; không có mảng trống lớn không có gì.
- Không có dòng "PAGE ERROR" khi chụp. Cảnh báo "runs off its box" ở hình tự vẽ thì tăng w/h.

## Phong cách giữ nguyên

Giấy bìa in màu, mép cắt nâu mảnh, gập bật lên từ mặt đất, đèn vàng một bên, ống kính macro chúc xuống 35-45 độ, nền đất kín khung (không có trời, không chân trời), màu trầm ấm. Cử động chỉ là xoay quanh nếp gấp, không phóng to, không mờ dần. Đổi bảng màu theo chủ đề, giữ các điều trên.

## Giọng

Mặc định `mac-dinh` (nam miền Nam, xem điều kiện ở `giong/DIEU-KHOAN.md`). Người dùng muốn giọng của họ: `giong-moi <ten> <file-ghi-am>` với bản thu sạch từ 1 phút, rồi `doc <thu-muc> --giong <ten>`. Chỉ tạo giọng của chính người dùng hoặc người đã đồng ý; không làm giọng người nổi tiếng hay để mạo danh.

Hình người thật, logo, nhân vật có bản quyền: chỉ dùng file người dùng đưa (`K.huyHieu`), không tự vẽ lại.
