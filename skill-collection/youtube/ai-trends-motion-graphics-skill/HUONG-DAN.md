# Hướng dẫn

## 1. Cần chuẩn bị
- **Claude Code**: bản desktop hoặc bản dòng lệnh (CLI).
- **Máy Windows** có Node.js (bản LTS), ffmpeg và Python 3. Claude sẽ kiểm tra giúp và hướng dẫn cài những gì còn thiếu.
- Video của bạn (A-roll), tốt nhất kèm file phụ đề **SRT**.

## 2. Cài skill
1. Tải repo này về dạng ZIP (bấm **Code → Download ZIP**) rồi giải nén.
2. Đổi tên thư mục thành `ai-trends-motion-graphics-skill`.
3. Chép thư mục vào `C:\Users\<tên bạn>\.claude\skills\`.

## 3. Lần đầu: cài Remotion
Mở một phiên Claude Code mới và gõ:

> Dùng ai-trends-motion-graphics-skill, cài Remotion trên máy mình.

Claude sẽ tạo project Remotion (mặc định ở `D:\MMO\Remotion`, bạn muốn để thư mục khác thì cứ nói), cài các gói cần thiết, chép brand kit và các style, rồi cài Whisper để lấy mốc thời gian từng chữ.

## 4. Đổi brand kit thành màu kênh của bạn
Nói với Claude: *"Đổi brand kit sang màu của mình: …"* và gửi danh sách màu hoặc một ảnh mẫu. Mọi style đều lấy màu và font từ `src/brand/brand.ts`, nên chỉ cần đổi một chỗ là tất cả style đổi theo.

## 5. Làm video
Gửi Claude video và file SRT, rồi chọn style:

> Đây là video và SRT của mình. Làm motion graphic theo style Higgsfield, lưu vào D:\Videos\Video-cua-minh.

Các bước Claude sẽ làm:
1. xem video từng khung hình;
2. canh mọi hiệu ứng theo giọng nói;
3. đưa bạn xem bảng phân cảnh;
4. dựng và kiểm tra từng khung hình;
5. render ra file MP4.

Cảnh nào cần hình hoặc clip mà không vẽ bằng code được, Claude sẽ viết prompt để bạn tự tạo bằng công cụ AI tạo ảnh hoặc video.

Mẹo:
- Nếu video gốc là 4K, hãy nói với Claude. Claude sẽ render ra 4K để hình vẫn nét như gốc.
- Nếu bạn dựng tiếp trong CapCut, hãy xin thêm **lớp overlay nền trong suốt**.
- Góp ý bằng lời bình thường, ví dụ "chữ mỏng quá", "dời cái này sang trái", "đừng che video". Góp ý về hình thức sẽ được lưu vào brand kit, nên các video sau cũng tự áp dụng.

## 6. Dạy Claude style mới
Gửi 1–3 video mẫu kèm tên style:

> Đây là style "X", phân tích rồi làm demo theo brand kit của mình.

Claude sẽ phân tích video, giải thích style đó, dựng bộ component dùng lại được và render một demo 15 giây. Khi bạn duyệt, style được lưu luôn vào skill.
