# 🎓 4Learn – Ứng dụng học tập tiếng Việt

Ứng dụng học tập lấy cảm hứng từ Duolingo, dành riêng cho người dùng Việt Nam.

## 📁 Cấu trúc file

```
4learn/
├── index.html              # Entry point
├── css/
│   └── main.css            # Toàn bộ styles
├── js/
│   ├── app.js              # Khởi động app, navigation, utilities
│   ├── auth.js             # Quản lý người dùng & XP
│   ├── config.js           # Cấu hình API keys
│   ├── home.js             # Trang chủ – danh sách chủ đề
│   ├── lessons.js          # Danh sách bài học & viewer
│   ├── quiz.js             # Engine quiz
│   ├── league.js           # Bảng xếp hạng toàn cầu
│   ├── admin.js            # Panel quản trị
│   └── chatbot.js          # AI chatbot (Groq)
├── api/
│   ├── supabase.js         # Supabase client & helpers
│   └── groq.js             # Groq AI API wrapper
└── SUPABASE_SCHEMA.sql     # Script tạo database
```

## 🚀 Cài đặt

### 1. Tạo Supabase Project
1. Vào [supabase.com](https://supabase.com) → tạo project mới
2. Vào **SQL Editor** → paste toàn bộ nội dung `SUPABASE_SCHEMA.sql` → chạy
3. Lấy **Project URL** và **anon key** từ Settings → API

### 2. Lấy Groq API Key
1. Vào [console.groq.com](https://console.groq.com) → tạo API key
2. Model mặc định: `llama3-8b-8192` (miễn phí)

### 3. Chạy ứng dụng
Mở `index.html` bằng bất kỳ web server nào:
```bash
# Ví dụ dùng Python
python -m http.server 8080
# Hoặc dùng VS Code Live Server extension
```

### 4. Cấu hình lần đầu
Khi mở app lần đầu, điền:
- Supabase URL
- Supabase Anon Key  
- Groq API Key

Thông tin được lưu trong `localStorage` của trình duyệt.

## 👑 Chế độ Admin

Để vào chế độ Admin:
- **Shift + Click** vào logo `🎓 4Learn`
- Nhập mật khẩu: `4learn2024`

Admin có thể:
- Tạo/sửa/xóa chủ đề học
- Tạo bài học bằng Markdown
- Thêm quiz trắc nghiệm vào bài học

## ✨ Tính năng

| Tính năng | Chi tiết |
|-----------|----------|
| 📚 Bài học | Viết bằng Markdown, render đẹp |
| 🧠 Quiz | Trắc nghiệm 4 lựa chọn sau mỗi bài |
| ⚡ XP System | +XP khi hoàn thành bài/quiz |
| 🔥 Streak | Đếm ngày học liên tiếp |
| 🏆 League | Bảng xếp hạng Vàng/Bạc/Đồng |
| 🤖 Chatbot | AI trả lời dựa trên nội dung trang |
| 🎉 Reset Modal | Thông báo khi reset bảng xếp hạng |

## 🗄️ Database Schema

### `categories`
| Cột | Kiểu | Mô tả |
|-----|------|-------|
| id | uuid | Primary key |
| name | text | Tên chủ đề |
| description | text | Mô tả |
| icon | text | Emoji icon |
| color | text | Màu hex |

### `lessons`
| Cột | Kiểu | Mô tả |
|-----|------|-------|
| id | uuid | Primary key |
| category_id | uuid | FK → categories |
| title | text | Tiêu đề |
| content | text | Markdown content |
| xp | int | XP thưởng |
| lesson_order | int | Thứ tự hiển thị |
| quiz_data | text | JSON array quiz |

### `leaderboard`
| Cột | Kiểu | Mô tả |
|-----|------|-------|
| user_id | text | ID người dùng |
| name | text | Tên hiển thị |
| xp_week | int | XP tuần này |
| xp_total | int | Tổng XP |
