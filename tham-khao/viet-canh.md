# Viết scene.js

Bắt đầu từ `scene.js` mẫu trong dự án: giữ phần import và `createHarness`, thay nền, hình, nhóm theo câu và máy quay.

## Toạ độ

- `x` ngang, `z` dương là về phía máy quay, `y` cao. Một đơn vị khoảng 1/5 người lớn đã phóng (`scale` 1.45).
- Nhân vật chính quanh gốc `(0, 0)`, `z` từ -3 tới 4. Nhà, chùa ở `z` -10 tới -20.
- Chia **trạm** khi đổi bối cảnh: gốc, `(-42, 0)`, `(42, 0)`. Cắt cảnh sang trạm khác đẹp hơn nhồi chung một chỗ. Thế giới rộng `x` ±72, `z` -80 tới 40.

## Máy quay `F.may([...])`

Một cảnh cho mỗi câu: `{ cau, nhin: [đích đầu, đích cuối], goc: [a, b], chuc: [a, b], xa: [a, b], net }`

| xa | Bề ngang thấy được | Dùng cho |
|---|---|---|
| 31-34 | 13 | 2-3 người, cận lá |
| 38-44 | 16-18 | nhóm 4-6 người, một cây với người |
| 50-64 | 21-27 | cả chùa, mở màn, kết phim |

- `goc` (radian) đổi dấu giữa các câu, trong khoảng ±0.3, luôn xê dịch nhẹ từ a sang b. `chuc` 33-45 độ.
- `nhin` nên có `y` từ 2 tới 5 để vật chính nằm nửa trên khung. `net`: điểm nét, đặt ngay vật chính; `'theo'` để nét đi theo đích.
- Lướt từ trạm nhỏ này sang trạm kia trong cùng câu: thêm `tu`, `den` (giây). Cắt giữa câu: thay `cau` bằng `luc: F.tu(5, 'làm')`.
- Câu 1 mở rộng rồi tiến vào; câu cuối lùi ra.

## Thời gian

- `F.cut(i)` lúc cắt sang câu i; `F.T[i]`, `F.E[i]` đầu và cuối câu i; `F.tu(i, 'chữ')` lúc đọc tới chữ đó (một chữ, không phải cụm); `F.DUR` hết phim.
- `F.mo(hình...)`: có từ đầu, bật lên khi mở màn.
- `F.hien(t, hình | [hình], { den })`: bật lên ở t, biến mất ở `den` (đặt đúng `F.cut(...)` để mắt không thấy).
- `F.doi(t, a, b)`: a gập xuống, b bật lên cùng chỗ (cây bệnh -> cây khoẻ).
- `F.nhan(t, K.nhan(thẻ, 'CHỮ', rộng, x, y, { mau, trai }))`: nhãn lật ra trên một thẻ.
- `const B = F.bui({...}); F.ban(t, B, [x,y,z], { count })`: tung hoa, lá rụng, giọt nước. `F.lap(t0, t1, mỗi, k => B.spawn(...))`: phun liên tục.
- `F.mua(2, 3)`: câu 2 và 3 trời mưa. `F.life.fallers / flyers / puffs`: lá rơi, bướm, khói (`at: [nha.khoi]`).
- `F.nhac('vui')`, hoặc `F.nhac('tram', 5, 'sang')`: trầm tới hết câu 5 rồi sáng lên.
- Cuối file: `F.chay()`.

Vật chỉ xuất hiện một lúc phải đi qua `F.hien` hoặc `F.doi`; vật tạo ra mà không đưa vào `mo`, `hien` hay `doi` sẽ nằm phẳng trên đất.

## Nền `H.printGround(({ washes, torn, band, ribbon, drifts, water, g, rnd, X, Z, ppu }) => ...)`

`washes([màu...])` loang cả nền; `torn(điểm, màu)` mảng giấy xé, điểm lấy từ `ring(x, z, rx, rz, độ méo)`; `band(z => x, z => nửa rộng)` lối đi; `water(ring(...), { colors, rim })` ao, hồ, vũng; `drifts((x, y) => vẽ)` cỏ vụn. Nền nhạt hơn và ít màu hơn hình đứng.

## Lỗi hay gặp

- Vật bị cây che: thêm vùng `chua` cho trạm đó trong `K.rai`.
- Người bị cắt mép: tăng `xa` hoặc thu hẹp hàng. Khung dọc rất hẹp, 5 người hàng ngang cần `xa` 42.
- Chữ trên biển bị ép nhỏ: tăng `w` hoặc giảm `size`.
- Trang lỗi khi tải: đọc dòng PAGE ERROR, thường là sai tên hình hoặc chữ không có trong câu khi gọi `F.tu`.
