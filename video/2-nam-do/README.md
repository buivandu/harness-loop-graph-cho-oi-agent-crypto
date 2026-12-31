# Short "Bitcoin 2 Năm Đỏ Liên Tiếp"

Dựng lại trong khoảng 1 phút khi có giá chốt năm 2026.

```sh
npm install                 # biểu tượng và phông chữ
./tai_anh.sh                # ảnh nền Pexels
# giọng đọc: tải vào giong/ (1, 2a, 2b-<phần trăm>, 2c-<nghìn đô>, 3, 4, 5), lấy từ lịch sử GenMax, tên ndc-2namdo-*
python3 lay_gia.py          # giá hai sàn và đường giá năm 2026
./lam.sh <thư mục scripts của nghiem-thu-video> <giá chốt>     # thêm --mau để đóng dấu BẢN MẪU
python3 <scripts>/nghiem_thu.py giao --ho-so chung-doc
```

| File | Việc |
|---|---|
| `lay_gia.py` | giá Binance và Coinbase qua CoinGecko, giá từng ngày năm 2026 |
| `tieng.py` | ghép giọng theo giá chốt, mốc từng chữ, phụ đề, tiêu đề và mô tả |
| `hinh.js`, `canh.js` | dựng hình dọc 1080x1920 và ảnh bìa, hình hiện theo chữ đang đọc |
| `nhac.py` | nhạc nền và tiếng động tự tổng hợp |
| `lam.sh` | chạy hết một lượt, kết quả ở `giao/` |

Giá chốt không thấp hơn 87.648 đô thì `tieng.py` tự dừng, vì câu "hai năm đỏ" không còn đúng.
Giọng đọc và video không lưu ở đây.
