# Ba đoạn thêm vào lịch "Ý tưởng video Nhịp Đập Crypto mỗi sáng"

Đã đưa vào lịch ngày 31/12/2026. Bản đang chạy nằm trong lịch; file này là tóm tắt. Lịch tải `canh_kenh.py` ở đúng commit `d47783c` và kiểm sha256, nên sửa script xong phải đổi cả hai số đó trong lịch.

## 1. Thay series A
A. "Soi 16 đồng trên SCEX": đủ 16 tập coin đã giao cho phiên dựng riêng (BTC, ETH, SOL, BNB, XRP, TRX, USDT, USDC, XAUT, PAXG, LINK, UNI, AAVE, ONDO, ENA, WLD). KHÔNG viết lại tập nào, dù doc còn ghi lịch cũ. Chỉ giữ tập mở đầu cả 16 đồng. Chỗ trống Thứ Ba, Bảy trả về "Altcoin Hot"; coin nằm trong 16 đồng chỉ làm khi có tin mới.

## 2. Bước 1b, CANH KÊNH (sau Bước 1, trước khi tìm tin)
Đọc https://www.youtube.com/feeds/videos.xml?channel_id=UCsFySgAs_Z7Ssq4h_NYxAWA, chạy phần soát của canh_kenh.py. Ghi "nd_kenh/YYYY-MM-DD": video, giờ đăng, lượt xem, lỗi. Đọc mọi "nd_kenh" cũ: chủ đề đã đăng thì không viết lại; nghiêng về loại video có lượt xem 24 giờ đầu cao hơn. Có lỗi trên video đang công khai thì đưa lên DÒNG ĐẦU tin Telegram. Không tự sửa video.

## 3. Bước 3b, SOÁT TIN (sau khi viết nháp, trước khi ghi sổ và gửi Telegram)
Giao cho MỘT agent riêng, chỉ đưa lời kịch bản và danh sách nguồn, không đưa lý do chọn ý. Mỗi con số, ngày, tên riêng là một dòng: ĐẠT, SỬA (kèm số đúng, nguồn, ngày) hoặc BỎ (không tìm được nguồn). Số suy ra từ số khác thì tự tính lại. Chỉ được ghi ĐẠT khi mở được trang gốc hoặc có hai nguồn độc lập khớp nhau.
Có SỬA hoặc BỎ thì sửa lời rồi soát lại đúng dòng đó, tối đa 2 vòng. Hết 2 vòng còn lỗi thì vẫn gửi, ghi rõ "CHƯA ĐẠT: ..." ở tra_loi và trong Telegram. Không chạy được agent soát thì ghi "CHƯA SOÁT". Kịch bản sạch ghi "Đã soát N số". Trạng thái vẫn là cho_anh: chốt là việc của anh.
