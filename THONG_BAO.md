Cập nhật: 23:14 25/11/2026

# Thông báo - Đọc Truyện Cho STV

Chào bạn! Đây là kênh thông báo chính thức của tiện ích **Đọc Truyện Cho STV** trên Microsoft Edge.

## Tính năng mới
- **10 nguồn giọng đọc:** Web Speech, Cartesia AI, VNPT SmartVoice, Google Gemini TTS, Zalo AI, Viettel AI, Microsoft Azure, Google Cloud, VieNeu-TTS và Nguồn đọc tự tạo *(ngừng hỗ trợ FPT.AI, ElevenLabs, Fish Audio)*.
- **Nâng cấp Nguồn đọc tự tạo:** Tùy biến linh hoạt máy chủ giọng đọc, hỗ trợ ẩn/hiện khóa bí mật và bấm kiểm tra kết nối trực tiếp.
- **Thay nhanh Web Speech (`Tắt` / `1s` / `8s`) & nút `Web tạm`:** Tự chuyển tạm sang giọng trình duyệt khi API chậm hoặc lỗi; kèm nút **Web tạm** cạnh đoạn đang đọc để nghe tạm 1 đoạn rồi tự quay lại nguồn chính.
- **Nạp trước thông minh:** Bật/tắt nạp trước từ 1-12 đoạn, tùy chọn chia câu nhỏ, nút **Mặc định**, và tự tắt với các nguồn giới hạn lượt gọi khắt khe.
- **Chuông thông báo cập nhật:** Thêm nút chuông ở chân tiện ích kèm chấm đỏ khi có tin mới, công tắc **Luôn hiện chuông** và hỗ trợ mở phóng to trên trang truyện.
- **Trang tiện ích riêng:** Nhấp logo **STV** để mở tab hướng dẫn lấy khóa API cho 10 nguồn, xem thông tin và trải nghiệm tab **xem trước v0.4.2**.
- **Ảnh bìa & thông tin truyện:** Hiển thị thêm tác giả, lượt xem, lượt thích, trạng thái phát hành; nhấp ảnh bìa để phóng to, tải về máy hoặc mở tab mới.
- **Đổi nhanh nguồn đọc:** Nhấp thẳng vào huy hiệu nguồn trên thanh trạng thái để đổi nguồn ngay mà không cần vào Cài đặt.
- **Sao lưu & khôi phục an toàn:** Tự động ẩn toàn bộ khóa API bí mật khi xuất `.json`; hỗ trợ 3 chế độ nhập (*Truyện mới*, *Cài đặt*, *Toàn bộ*).
- **Về trang giới thiệu nhanh:** Ở chương đầu hoặc cuối, bấm chuyển chương lần 2 trong 3 giây để quay lại trang giới thiệu truyện.

## Cải tiến giao diện & trải nghiệm
- **Giao diện Sáng / Tối đồng bộ:** Chuyển đổi thủ công hoặc theo hệ thống, nạp nền sớm chống lóe trắng ban đêm và làm mới bộ biểu tượng.
- **Thanh điều khiển nổi (Mini Player):** Kính mờ, kéo thả, thu gọn thành bong bóng, hết rung lắc khi rê chuột; nút phát 3 màu (**xanh lá** nghe, **đỏ** tạm dừng, **vàng** tiếp tục), nhãn **`CHƯƠNG` / `ĐOẠN`** và **`Web tạm`**.
- **Theo dõi dung lượng chi tiết:** Tách riêng thanh **Đồng bộ** và **Trên máy**, mở xem chi tiết từng mục (có ẩn API Keys).
- **Danh sách truyện trực quan hơn:** Tự cuộn chữ tiêu đề dài khi rê chuột, hiện đoạn đang đọc dở và đổi màu theo ngày lưu (15 / 30 / 60 ngày).
- **Tinh chỉnh cài đặt tiện hơn:** Thêm nút **Mặc định** cho khoảng nghỉ và phím tắt; mặt đồng hồ hẹn giờ tròn (phút ngoài, giờ trong) dễ kéo xoay hoặc gõ số.
- **Trải nghiệm thoải mái hơn:** Khôi phục chuột phải và bôi đen sao chép; tự nhắc cài công cụ kích hoạt giọng Việt nếu thiếu; thông báo nổi rõ ràng kèm biểu tượng.

## Tối ưu mã nguồn
- **Sửa lỗi người dùng báo cáo:** Khắc phục lỗi chỉnh khoảng nghỉ xuống dòng bị hồi về `1200ms` và lỗi không đổi được giọng đọc khác. Và lỗi không thay đổi được giọng đọc.
- **Nâng cấp an toàn từ `0.4.0` lên `0.4.1`:** Tự chuyển đổi dữ liệu và tương thích tệp sao lưu cũ không mất tiến độ; nén dữ liệu đồng bộ tránh đầy hạn mức.
- **Sửa lỗi giọng trình duyệt trên Edge:** Ưu tiên giọng tiếng Việt tự nhiên và khắc phục tình trạng ngắt tiếng khi đọc đoạn dài.
- **Khóa phát đa tab & giữ vị trí đọc:** Tránh nhiều tab đọc chồng tiếng cùng lúc; giữ nguyên đoạn đang nghe khi đổi giọng hoặc nguồn đọc.
- **Dự phòng nguồn thông minh:** Tự chuyển tạm sang Web Speech khi API lỗi mà không ghi đè cấu hình gốc, kèm thông báo rõ nguyên nhân.
- **Ổn định tự động dừng & phím `Esc`:** Sửa sót đồng hồ khi dừng theo chương hoặc điều kiện kép; bấm `Esc` chỉ đóng hộp thoại đang mở mà không tắt tiếng.
- **Từ điển & bộ đệm mượt hơn:** Bỏ giới hạn 50 từ, sửa nhận diện ký tự đặc biệt; bộ đệm âm thanh tự dọn sau 12 giờ, ưu tiên giữ đoạn nghe lại và ổn định quản lý khóa nguồn đọc.

---

## Lưu ý khi sử dụng
- Nếu trình duyệt chưa có giọng tiếng Việt mặc định, hãy cài thêm gói ngôn ngữ Tiếng Việt trong Windows hoặc dùng Microsoft Edge để có sẵn giọng đọc tự nhiên.
- Nếu các nguồn API (Gemini, Azure, Google Cloud, VNPT...) gặp quá tải, hãy bật **Thay nhanh bằng Web Speech** (`1s` hoặc `8s`) trong Cài đặt để tự chuyển sang giọng dự phòng.
- Vì bản này thay đổi khá nhiều cả giao diện lẫn hệ thống bên trong nên có thể vẫn còn sót tình huống nhỏ chưa thử hết, nhưng các lỗi các bạn báo cáo đều đã được xử lý.
- Nếu gặp lỗi hoặc cần góp ý, bạn có thể bấm nút **Báo lỗi** hoặc ghé [mã nguồn GitHub](https://github.com/SpaceheroVN/DocTruyenSangTacViet).