# Bộ hình `const K = taoKit(H, mau)`

`mau` ghi đè bảng màu, ví dụ `{ lam: '#6b8f71', tile: '#446688' }`. Mọi hàm trả về một hình (hoặc mảng hình) để đưa vào `F.mo` / `F.hien`.

| Gọi | Ra gì |
|---|---|
| `K.nguoi({ kieu, tay, ao, quan, toc, dau, non, phuHieu }, x, z, scale, yaw)` | người. `kieu`: nam, nu (trẻ em), anh, aodai, ba, me, baCu. `tay`: xuoi, chap, sach, dan, vay, qua, dat, trai, keo, phun |
| `K.nongDan({ tay }, x, z)` | nhà vườn đội nón lá, scale 1.45 |
| `K.cay(loai, x, z, { seed, scale })` | cay, hoa, sauRieng, chuoi, tieu |
| `K.rai({ chua, loai })` | rải cây và bụi kín thế giới. `chua: [[x, z, rx, rz], ...]` là vùng chừa trống, phía trước vùng đó cũng không có cây cao |
| `K.dat(ten, x, z, { scale, yaw })` | bui, co, da, sen, chauSen, boCau, ga, lu, sotTrai, dongTrai, sotLa (lá bệnh), hangRao, den (lồng đèn), lua |
| `K.bien('CHỮ', x, z, { w, size, mau, muc, dong2, scale })` | biển gỗ. `w` khoảng 0.6 mỗi ký tự khi `size` 0.8 |
| `K.nhaNgoi(x, z, yaw)` | nhà mái ngói; `.khoi` cho khói bếp |
| `K.chua(x, z)` | chùa hai tầng mái cong, rộng 18; trả về mảng |
| `K.leu(x, z, yaw, mau)` | lều trại |
| `K.laTo(x, z, { dom, chay, scale })` | lá khổng lồ cao 13 để chỉ triệu chứng. `dom: []`, `chay: false` là lá khoẻ |
| `K.nhan(the, 'CHỮ', w, x, y, { mau, trai })` | nhãn gắn lên thẻ, hiện bằng `F.nhan` |
| `K.huyHieu(anh, x, z, { cao })` | hình PNG nền trong của người dùng dựng trên giá gỗ. Tải trước: `const anh = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = './logo.png'; });` |
| `K.popup(pts, paint, { x, z, scale, yaw, cross, sway })` | đặt hình tự vẽ |
| `K.VI_TRI_HOA` | chỗ có hoa, cho bướm |

Trẻ em `scale` 0.95-1.2, người lớn 1.45-1.6. Nắm tay: `tay: 'dat'`, `yT`/`yP` là độ cao bàn tay trái/phải trong khung hình (1.55 ngang hông, 2.3 cho trẻ giơ lên nắm tay người lớn, dưới 1.4 là buông xuống); người lớn scale 1.6 và trẻ scale 1.05 đứng cách nhau 2.9.

## Tự vẽ hình mới

```js
const D = P2.draw2, { fillLeaf, fillLimb } = P2;
const xe = P2.drawnPiece((g, ink) => {
  g.fillStyle = ink('#b9402f'); D.rect(g, -1.5, 0.4, 3, 1.2, 0.2);      // phần cắt: quyết định đường viền
  g.fillStyle = ink('#f5ead2', 'print'); D.rect(g, -1.2, 0.9, 1, 0.5);  // 'print': chỉ in lên, không đổi viền
  g.fillStyle = ink('#2b2320'); D.ell(g, -0.9, 0.4, 0.4, 0.4); D.ell(g, 0.9, 0.4, 0.4, 0.4);
}, { w: 3.4, h: 2, name: 'xe' });
F.hien(F.cut(3), K.popup(...xe, { x: 2, z: 1, scale: 1.3, effects: 1 }));
```

- Gốc `(0, 0)` ở giữa chân hình, `y` đi lên, đơn vị như thế giới. `D.rect(g, x, y, w, h, bo)`, `D.ell(g, x, y, rx, ry)`, `D.poly(g, [[x, y]...])`, `fillLeaf(g, x, y, dài, góc, độ mập)`, `fillLimb(g, x0, y0, giữa x, giữa y, x1, y1, dày đầu, dày cuối)`.
- Các phần cắt phải chạm nhau thành một khối; phần rời bị bỏ (chương trình có cảnh báo "separate parts").
- Hình mập, ít chi tiết, 3-5 màu, mỗi hình có một màu tương phản. Không vẽ nét mảnh dưới 3% bề ngang.
- Vật tròn đứng (cây, cột): thêm `cross: true`. Nhà, hộp: `boxFold` trong `papercraft/lib/paperkit-3d.js`.
