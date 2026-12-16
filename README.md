# Cùng Vi – website giới thiệu (doanngoctuongvi.vn)

Trang giới thiệu tĩnh cho thương hiệu **Cùng Vi** (tranh vải Nhật Kinusaiga tự làm), chạy trên GitHub Pages, tên miền `doanngoctuongvi.vn`.

## Trạng thái pháp lý của nội dung
- Đây là **trang giới thiệu**, KHÔNG có giá, giỏ hàng, nút đặt hàng hay thanh toán.
- Chỉ bật chức năng bán hàng sau khi đã có hộ kinh doanh và đã **thông báo website TMĐT với Bộ Công Thương** (online.gov.vn). Khi đó cập nhật chân trang: tên hộ kinh doanh, mã số thuế, địa chỉ, logo "Đã thông báo Bộ Công Thương".

## Phương án màu
- Mặc định: **phương án D** (kem sữa hồng, xanh dương pastel). Logo: **A1**.
- Đổi phương án: sửa `<body data-v="d">` trong `index.html` thành `a`, `b` hoặc `c`.
- Xem thử không cần sửa code: thêm `#phuong-an-a` (hoặc `-b`, `-c`, `-d`) vào cuối đường dẫn.
- Bản nháp cửa hàng đầy đủ (có giá, giỏ hàng, thanh chọn A/B/C/D) nằm ở nhánh `ban-nhap-cua-hang`, KHÔNG được xuất bản.

## Cấu trúc
| File | Vai trò |
|---|---|
| `index.html` | Trang chính |
| `404.html` | Trang lỗi |
| `CNAME` | Tên miền tuỳ chỉnh cho GitHub Pages |
| `img/` | Logo A1, favicon, ảnh tranh người tuyết, chibi Vi |
| `robots.txt`, `sitemap.xml` | Cho Google |

## DNS (Mắt Bão)
| Loại | Tên | Giá trị |
|---|---|---|
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| CNAME | www | `<tên-tài-khoản>.github.io` |
