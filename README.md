# harness-loop-graph-cho-oi-agent-crypto

Đội agent cơ bản cho kênh YouTube Nhịp Đập Crypto.

**Canh kênh → Săn tin → Soát tin → NGƯỜI CHỐT → Dựng ⇄ Nghiệm thu → NGƯỜI DUYỆT ĐĂNG → Canh kênh**

| File | Việc |
|---|---|
| `canh_kenh.py` | Canh kênh: đọc RSS công khai, bắt lỗi tiêu đề và mô tả trên video đã đăng |
| `lenh-them-vao-lich-6h52.md` | Ba đoạn lệnh cho lịch buổi sáng: chống trùng, Canh kênh, Soát tin. Mới là bản nháp, chưa đưa vào lịch |

## Chạy
```
python3 canh_kenh.py                # kênh mặc định
python3 canh_kenh.py CHANNEL_ID     # kênh khác
python3 canh_kenh.py file.xml       # RSS đã tải về
```
Mã thoát: `0` sạch, `1` có lỗi trên video, `2` không đọc được kênh. Không cần khóa API hay đăng nhập.
