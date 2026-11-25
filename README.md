<div align="center">
  <img src="docs/icons/logo.svg" alt="Đọc Truyện Cho Sáng Tác Việt" width="200" />
  <p>Tiện ích trình duyệt tự động đọc truyện trên <a href="https://sangtacviet.com">Sáng Tác Việt</a>, hỗ trợ 10 nguồn giọng đọc TTS.</p>
</div>

[![Version](https://img.shields.io/badge/version-0.4.1-orange)](#)
[![License](https://img.shields.io/badge/license-MIT-blue)](#)
[![Edge Add-on](https://img.shields.io/badge/Microsoft%20Edge-Add--on-0078d4?logo=microsoftedge)](https://microsoftedge.microsoft.com/addons/detail/mabgcghglcjheefkkicmkpmlhaooiiae)

---

### Lưu ý để có giọng đọc miễn phí
Đáp ứng **1 trong 2** điều kiện sau:
1. Cài gói ngôn ngữ Tiếng Việt trong **Windows** (hoặc chạy `Kich_hoat_giong_An.bat` để kích hoạt nhanh).
2. Cài gói ngôn ngữ Tiếng Việt trong **Microsoft Edge**.

---

### 10 nguồn giọng đọc chính thức

| Nguồn đọc | Hạn mức miễn phí / Yêu cầu | Điểm nổi bật |
| :--- | :--- | :--- |
| **Web Speech API** | Miễn phí, có sẵn | Dùng ngay; tự kiểm tra & gợi ý kích hoạt giọng Việt nếu thiếu |
| **Cartesia AI** | 20.000 credits/tháng *(không cần thẻ)* | Độ trễ thấp, phản hồi nhanh |
| **VNPT SmartVoice** | 30.000 ký tự/tháng *(không cần thẻ)* | Giọng 3 miền Bắc - Trung - Nam |
| **Google Gemini TTS** | Theo hạn mức AI Studio *(không cần thẻ)* | Giọng AI biểu cảm theo ngữ cảnh |
| **Zalo AI TTS** | ~60.000 ký tự/tháng, 2.000/ngày *(không thẻ)* | 6 giọng Nam/Nữ Bắc - Nam |
| **Viettel AI TTS** | Tặng 50.000 ký tự mới *(không cần thẻ)* | Nhiều giọng đọc 3 miền |
| **Microsoft Azure TTS** | 500.000 ký tự/tháng F0 *(cần thẻ xác minh)* | Giọng Neural mượt mà (Hoài My, Nam Minh) |
| **Google Cloud TTS** | 4M Standard hoặc 1M Neural2/tháng *(cần thẻ)* | Ổn định, nhiều giọng tiếng Việt |
| **VieNeu-TTS** | Không giới hạn *(chạy offline trên máy)* | Chuẩn `/v1/audio/speech`, không cần mạng |
| **Nguồn tự tạo (Custom)** | Tùy máy chủ người dùng | Hỗ trợ POST/GET, Headers, `{{van_ban}}`, Audio Path & **Test API** |

> *Lưu ý nâng cấp:* Từ `v0.4.1` bản chính thức, tiện ích ngừng hỗ trợ **FPT.AI**, **ElevenLabs** và **Fish Audio**; cấu hình cũ từ `v0.4.0` sẽ tự chuyển an toàn về **Web Speech API**.

---

### Tính năng nổi bật

- **Điều khiển phát toàn diện:** Tốc độ `0.5x-3.0x`, âm lượng `0%-200%`, đọc tên truyện/chương, chỉnh khoảng nghỉ dấu câu (`300 / 800 / 1200ms`), tự chuyển chương và giữ nguyên đoạn khi đổi giọng.
- **Đổi nhanh & Thay nhanh Web Speech:** Nhấp huy hiệu nguồn trên thanh trạng thái để đổi nhanh; tự chuyển sang Web Speech (`Tắt` / `1s` / `8s`) khi API lỗi mà giữ nguyên nguồn gốc, kèm nút **`Web tạm`** cạnh đoạn đọc.
- **Nạp trước & Bộ đệm nền:** Tùy chỉnh nạp trước `1-12` đoạn, chia đoạn dài thành câu nhỏ, tự tắt với nguồn giới hạn gắt; lưu đệm IndexedDB tự dọn sau 12 giờ và ưu tiên giữ đoạn hay nghe lại.
- **Giao diện Sáng / Tối & Mini Player:** Đồng bộ toàn bộ giao diện, nạp sớm chống lóe trắng ban đêm, làm mới bộ biểu tượng. Thanh điều khiển nổi kính mờ kéo thả/thu gọn thành bong bóng, nút phát 3 màu (xanh lá / đỏ / vàng), nhãn `CHƯƠNG` / `ĐOẠN` và `Web tạm`.
- **Khóa phát đa tab & Tự động dừng:** Chặn nhiều tab phát chồng tiếng; hẹn giờ bằng mặt đồng hồ tròn theo thời lượng, giờ thực, số chương hoặc điều kiện kết hợp (`VÀ` / `HOẶC`).
- **Danh sách đọc, Ảnh bìa & Từ điển:** Hiện tác giả, lượt xem/thích, trạng thái phát hành, xem phóng to & tải ảnh bìa; danh sách truyện hiện `Đoạn X`, tự cuộn chữ tiêu đề dài, phân màu mốc ngày lưu (`15 / 30 / 60` ngày); từ điển phát âm không giới hạn.
- **Sao lưu, Lưu trữ & Trang tiện ích:** Xuất `.json` tự ẩn khóa API bí mật, nhập 3 chế độ (*Truyện mới*, *Cài đặt*, *Toàn bộ*, tương thích `v0.4.0`); tách 2 thanh dung lượng **Đồng bộ** / **Nội bộ** kèm chi tiết; có chuông thông báo mới và **Trang tiện ích** (nhấp logo `STV`) gồm hướng dẫn lấy API & tab **xem trước `v0.4.2`**.

---

### Phím tắt bàn phím *(tùy chỉnh được, có nút Mặc định)*

| Phím tắt | Chức năng |
| :---: | :--- |
| `Space` / `K` | Phát / Tạm dừng |
| `Esc` | Dừng hẳn *(chỉ đóng hộp thoại nếu đang mở thông báo, ảnh bìa hoặc lưu trữ)* |
| `R` | Đọc lại từ đầu chương |
| `←` / `→` | Chương trước / Chương sau *(bấm lần 2 trong 3 giây ở đầu/cuối để về trang giới thiệu)* |
| `↑` / `↓` | Tăng / Giảm âm lượng |
| `[` / `]` | Giảm / Tăng tốc độ |
| `,` / `.` | Lùi / Tiếp đoạn đọc |

---

### Cài đặt & Cấu hình API

- **Cài từ cửa hàng:** Tải trực tiếp tại [Microsoft Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/mabgcghglcjheefkkicmkpmlhaooiiae).
- **Cài thủ công:** Tải & giải nén mã nguồn → mở `edge://extensions` → bật **Developer mode** → **Load unpacked** trỏ vào `DocTruyenSTV_v0.4.1`.
- **Thêm nguồn API:** Mở tiện ích → **Cài đặt** → **Nguồn giọng đọc** → **+ Thêm nguồn đọc mới** → nhập khóa API và bấm **Lưu**. Xem hướng dẫn lấy khóa chi tiết bằng cách nhấp vào logo **STV** → tab **Hướng dẫn lấy API**.

> **Mẹo:** Khi các nguồn API đám mây bị quá tải hoặc chạm giới hạn lượt gọi, hãy bật **Thay nhanh bằng Web Speech** (`1s` hoặc `8s`) để nghe liền mạch không bị gián đoạn.

---

### Cấu trúc dự án

<details>
<summary>Bấm để xem cây thư mục <code>versions/DocTruyenSTV_v0.4.1/</code></summary>

```text
versions/DocTruyenSTV_v0.4.1/
├── manifest.json                     # Khai báo tiện ích (Manifest V3)
├── cua_so_noi.html                   # Giao diện cửa sổ nổi chính
├── trang_tien_ich.html               # Trang tiện ích
├── trang_tien_ich.js                 # Logic trang tiện ích & đồng bộ Sáng/Tối
├── chay_ngam.js                      # Service worker xử lý API TTS & bộ đệm nền
├── chuyen_doi.js                     # Chuẩn hóa cấu hình & di trú dữ liệu từ v0.4.0
├── caidat/
│   └── chu_de_giao_dien.js           # Hệ thống chủ đề Sáng / Tối dùng chung
├── bangdieukhien/
│   ├── ap_dung_theme_som.js          # Nạp giao diện sớm chống lóe trắng
│   ├── chinh.js                      # Điểm khởi chạy cửa sổ nổi
│   ├── cua_so_noi.css                # Kiểu dáng Sáng/Tối của popup
│   ├── dieu_khien_trinh_phat.js      # Điều khiển phát, đổi nhanh nguồn, xem ảnh bìa
│   ├── giao_dien_cai_dat.js          # Nguồn đọc, thay nhanh, nạp trước, hẹn giờ, phím tắt
│   ├── quan_ly_cau_hinh.js           # Đọc/ghi bộ nhớ Đồng bộ & Nội bộ tập trung
│   ├── quan_ly_thu_vien.js           # Danh sách đọc, từ điển, sao lưu 3 chế độ, lưu trữ
│   ├── thong_bao.js                  # Chuông thông báo & tải tin cập nhật
│   └── tien_ich.js                   # Thông báo nổi, xác nhận, cuộn chữ
├── noidung/
│   ├── cau_hinh.js                   # Cấu hình trang truyện, từ điển & bộ đệm ảnh bìa
│   ├── giao_dien.js                  # Mini Player, phím tắt, khóa đa tab, đồng bộ tiến độ
│   ├── hop_thoai_thong_bao.js        # Hộp thoại phóng to (thông báo, ảnh bìa, lưu trữ)
│   └── xu_ly.js                      # Lõi phát âm thanh (Web Speech & API, nạp trước, Web tạm)
└── icons/
    └── icon{16,32,48,128}.png
```

</details>

---

### Đóng góp & Liên hệ

- 🐛 **Báo lỗi / Góp ý:** [Google Form](https://forms.gle/rcrew33xXDU144j79)
- ⭐ **Đánh giá:** [Edge Add-ons Store](https://microsoftedge.microsoft.com/addons/detail/mabgcghglcjheefkkicmkpmlhaooiiae)
- ☕ **Ủng hộ mình:** [biolink.com.vn/autostv](https://biolink.com.vn/autostv)

---

### Giấy phép

[MIT License](LICENSE) © SpaceheroVN