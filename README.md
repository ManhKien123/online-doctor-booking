# Online Doctor Appointment Booking System

Monorepo chạy trên **VS Code** gồm:
- **Frontend:** Vue 3 + Vite + Pinia + Vue Router + Axios
- **Backend:** Node.js + Express + Firebase Firestore + JWT + Swagger
- **Database/Services:** Firebase Firestore, Firebase Admin SDK, SMTP/Twilio tùy chọn

## 1) Phân tích diagram và mapping thiết kế

### 1.1 Luồng nghiệp vụ chính từ diagram
1. Người dùng bắt đầu từ đăng ký / đăng nhập.
2. Tìm bác sĩ theo **specialty / name / date**.
3. Chọn bác sĩ.
4. Xem lịch rảnh và time slot.
5. Chọn ngày + slot, nhập **symptoms / notes**.
6. Hệ thống **validate slot availability**.
7. Nếu slot không còn trống: trả lỗi và cho người dùng chọn lại.
8. Nếu slot còn trống: hệ thống **lock slot tạm thời**.
9. Tạo **appointment PENDING**.
10. Người dùng chọn phương thức thanh toán:
   - **Online payment**
   - **Pay at clinic**
11. Nếu online payment:
   - Tạo payment transaction.
   - Nếu thành công: `payment=PAID`, `appointment=CONFIRMED`, `slot=BOOKED`, sinh `appointment_code`, gửi email/SMS.
   - Nếu thất bại: `payment=FAILED`, **release locked slot**, cho retry.
12. Nếu pay at clinic:
   - Appointment được **CONFIRMED** ngay.
   - Slot cập nhật **BOOKED**.
   - Sinh `appointment_code`, gửi email/SMS.

### 1.2 Mapping diagram -> module backend
- **Auth Module**
  - Register/Login/Profile/JWT/Role middleware
- **Doctor Module**
  - Search doctor theo specialty/name/date
  - Xem profile bác sĩ
- **Schedule Module**
  - Tạo lịch bác sĩ
  - Sinh slot
  - Xem slot available / lock / release / book
- **Appointment Module**
  - Tạo appointment PENDING
  - Confirm/Cancel/Reschedule/List history
- **Payment Module**
  - Tạo online payment request
  - Mock callback success/fail
  - Retry payment
  - Pay at clinic
- **Notification Module**
  - Gửi email/SMS và log notification

### 1.3 Mapping diagram -> schema Firestore
Mô phỏng các bảng trong diagram bằng collection Firestore:
- `user_accounts`
- `patients`
- `specialties`
- `clinics`
- `doctors`
- `doctor_schedules`
- `time_slots`
- `appointments`
- `payments`
- `notifications`

### 1.4 Assumptions
1. Firestore là NoSQL nhưng code vẫn giữ field-name và structure bám sát “bảng” trong ERD.
2. `USER_ACCOUNT.role` có 3 giá trị: `patient`, `doctor`, `admin`.
3. Slot được lock bằng các field:
   - `status = LOCKED`
   - `lockUntil`
   - `lockedBy`
4. TTL tự động của Firestore không bắt buộc; backend có job giải phóng lock hết hạn khi query và khi thao tác appointment/payment.
5. Thanh toán online dùng **mock payment gateway** để dễ chạy local trên VS Code. Có endpoint callback success/fail để mô phỏng.
6. Email/SMS có thể chạy ở 2 mode:
   - Có cấu hình SMTP/Twilio -> gửi thật
   - Không cấu hình -> log console + lưu collection `notifications`
7. JWT do backend cấp phát; Firebase dùng cho Firestore/Admin SDK.
8. Bác sĩ/admin có thể quản lý lịch, admin quản lý doctor/specialty/clinic/user.
9. Một slot chỉ thuộc một doctor schedule và chỉ được book cho một appointment active.
10. Pagination/search được áp dụng ở danh sách doctors, appointments, schedules.

### 1.5 Mapping -> API workflow
- **Register/Login**
  - `POST /api/auth/register`
  - `POST /api/auth/login`
- **Search doctor / view doctor / view available schedule**
  - `GET /api/doctors`
  - `GET /api/doctors/:id`
  - `GET /api/schedules/available-slots`
- **Create appointment request**
  - `POST /api/appointments`
  - backend validate slot -> lock slot -> create appointment `PENDING`
- **Payment**
  - `POST /api/payments/appointments/:appointmentId/create`
  - `POST /api/payments/:paymentId/mock-callback`
  - `POST /api/payments/appointments/:appointmentId/pay-at-clinic`
  - `POST /api/payments/appointments/:appointmentId/retry`
- **Notification**
  - chạy sau khi confirm appointment
- **Doctor/Admin operations**
  - manage schedules, mark completed, manage doctors/specialties/clinics/users

## 2) Kiến trúc thư mục

```bash
online-doctor-booking/
  backend/
  frontend/
```

## 3) Cách chạy nhanh

### 3.1 Backend
```bash
cd backend
cp .env.example .env
npm install
npm run seed
npm run dev
```

### 3.2 Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

## 4) Firebase setup
1. Tạo Firebase project.
2. Bật Firestore.
3. Tạo service account JSON.
4. Encode JSON thành **base64** rồi gán vào `FIREBASE_SERVICE_ACCOUNT_BASE64` trong `.env` backend.

Ví dụ Linux/macOS:
```bash
base64 serviceAccount.json | tr -d '\n'
```

Windows PowerShell:
```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes("serviceAccount.json"))
```

## 5) Seed accounts mặc định
Sau `npm run seed` backend sẽ tạo:
- Admin: `admin@example.com / Admin@123`
- Doctor: `doctor1@example.com / Doctor@123`
- Patient: `patient1@example.com / Patient@123`

## 6) Swagger
Chạy backend rồi mở:
- `http://localhost:3000/api-docs`

## 7) Ghi chú triển khai
- Dự án có đầy đủ source scaffold để chạy và mở rộng.
- Payment online hiện đang là mock flow nhưng đúng sequence diagram.
- Frontend đã có các màn hình và flow chính cho patient/doctor/admin.

