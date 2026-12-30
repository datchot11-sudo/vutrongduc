-- Cấu trúc database Bệnh viện Đa khoa Thủy Nguyên (TiDB Cloud, kiểu MySQL)
-- Web tự chạy file này ở lần kết nối đầu tiên. Bản chạy trên máy dùng database/schema.sql.

CREATE TABLE IF NOT EXISTS departments (
  id          VARCHAR(100) PRIMARY KEY,
  name        VARCHAR(255) NOT NULL,
  icon        VARCHAR(255) NOT NULL DEFAULT 'HeartPulse',
  description LONGTEXT NOT NULL,
  highlights  LONGTEXT NOT NULL,   -- JSON: danh sách điểm nổi bật
  image_url   LONGTEXT NOT NULL,
  rooms       LONGTEXT NOT NULL,  -- JSON: danh sách phòng khám
  row_seq        BIGINT NOT NULL AUTO_INCREMENT UNIQUE  -- thứ tự thêm vào
) DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_bin AUTO_ID_CACHE = 1;

CREATE TABLE IF NOT EXISTS doctors (
  id               VARCHAR(100) PRIMARY KEY,
  doctor_code      VARCHAR(255),
  name             VARCHAR(255) NOT NULL,
  title            VARCHAR(1000) NOT NULL DEFAULT '',
  specialty_id     VARCHAR(100) NOT NULL,
  specialty_name   VARCHAR(255) NOT NULL DEFAULT '',
  image_url        LONGTEXT NOT NULL,
  experience       VARCHAR(1000) NOT NULL DEFAULT '',
  rating           DOUBLE NOT NULL DEFAULT 5,
  room             VARCHAR(255),
  current_schedule LONGTEXT NOT NULL, -- JSON: các ngày làm việc trong tuần
  work_status      VARCHAR(255) NOT NULL DEFAULT 'Đang làm việc',
  row_seq        BIGINT NOT NULL AUTO_INCREMENT UNIQUE,  -- thứ tự thêm vào
  FOREIGN KEY (specialty_id) REFERENCES departments(id) ON DELETE RESTRICT
) DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_bin AUTO_ID_CACHE = 1;

CREATE TABLE IF NOT EXISTS accounts (
  id             VARCHAR(100) PRIMARY KEY,
  username       VARCHAR(100) NOT NULL,
  password_hash  VARCHAR(255) NOT NULL,              -- băm scrypt, không lưu mật khẩu gốc
  full_name      VARCHAR(255) NOT NULL,
  role           ENUM('Patient', 'Doctor', 'Receptionist', 'Admin') NOT NULL,
  phone          VARCHAR(255),
  email          VARCHAR(255),
  cccd           VARCHAR(255),
  insurance_code VARCHAR(255),
  gender         VARCHAR(255),
  dob            VARCHAR(255),
  address        VARCHAR(1000),
  specialty_id   VARCHAR(100),
  status         ENUM('Active', 'Locked') NOT NULL DEFAULT 'Active',
  row_seq        BIGINT NOT NULL AUTO_INCREMENT UNIQUE,  -- thứ tự thêm vào
  UNIQUE KEY idx_accounts_username ((lower(username)))
) DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_bin AUTO_ID_CACHE = 1;

CREATE TABLE IF NOT EXISTS sessions (
  token_hash VARCHAR(100) PRIMARY KEY,
  account_id VARCHAR(100) NOT NULL,
  expires_at BIGINT NOT NULL,
  FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
) DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_bin;

CREATE TABLE IF NOT EXISTS schedules (
  id               VARCHAR(100) PRIMARY KEY,
  doctor_id        VARCHAR(100) NOT NULL,
  doctor_name      VARCHAR(255) NOT NULL,
  department_id    VARCHAR(100),
  department_name  VARCHAR(255),
  date             VARCHAR(100) NOT NULL,            -- yyyy-mm-dd
  time_slot        VARCHAR(100) NOT NULL,            -- 07:30-08:30
  shift_type       VARCHAR(255),
  room             VARCHAR(255),
  status           VARCHAR(255) NOT NULL DEFAULT 'Đang mở',
  note             VARCHAR(1000),
  max_patients     INT NOT NULL DEFAULT 5,
  current_patients INT UNSIGNED NOT NULL DEFAULT 0,
  FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE,
  KEY idx_schedules_date (date, doctor_id)
) DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_bin;

CREATE TABLE IF NOT EXISTS bookings (
  id                 VARCHAR(100) PRIMARY KEY,
  patient_account_id VARCHAR(100),
  schedule_id        VARCHAR(100),
  guest_key          VARCHAR(100),                   -- nhận ra khách đặt lịch không cần tài khoản
  patient_name       VARCHAR(255) NOT NULL,
  patient_phone      VARCHAR(100) NOT NULL,
  patient_email      VARCHAR(255) NOT NULL DEFAULT '',
  dob                VARCHAR(255) NOT NULL,
  gender             VARCHAR(255) NOT NULL,
  cccd               VARCHAR(255),
  insurance_code     VARCHAR(255),
  appointment_date   VARCHAR(100) NOT NULL,
  appointment_time   VARCHAR(255) NOT NULL,
  department_id      VARCHAR(100) NOT NULL,
  department_name    VARCHAR(255) NOT NULL,
  doctor_id          VARCHAR(100) NOT NULL DEFAULT '',
  doctor_name        VARCHAR(255) NOT NULL DEFAULT '',
  reason             VARCHAR(1000) NOT NULL DEFAULT '',
  status             ENUM('Pending', 'Confirmed', 'Checked-In', 'Completed', 'Cancelled') NOT NULL DEFAULT 'Pending',
  queue_number       VARCHAR(255) NOT NULL,
  created_at         VARCHAR(255) NOT NULL,
  payment_status     ENUM('Unpaid', 'Paid') NOT NULL DEFAULT 'Unpaid',
  payment_method     VARCHAR(255),
  payment_amount     INT,
  -- Kết quả khám (có giá trị sau khi bác sĩ hoàn tất ca khám)
  exam_symptoms      LONGTEXT,
  exam_diagnosis     LONGTEXT,
  exam_doctor_note   LONGTEXT,
  exam_images        LONGTEXT,  -- JSON: ảnh bệnh án
  row_seq        BIGINT NOT NULL AUTO_INCREMENT UNIQUE,  -- thứ tự thêm vào
  FOREIGN KEY (patient_account_id) REFERENCES accounts(id) ON DELETE SET NULL,
  FOREIGN KEY (schedule_id) REFERENCES schedules(id) ON DELETE SET NULL,
  KEY idx_bookings_phone (patient_phone),
  KEY idx_bookings_date (appointment_date, department_id)
) DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_bin AUTO_ID_CACHE = 1;

CREATE TABLE IF NOT EXISTS medicines (
  id             VARCHAR(100) PRIMARY KEY,
  name           VARCHAR(255) NOT NULL,
  type           VARCHAR(255) NOT NULL DEFAULT '',
  unit           VARCHAR(255) NOT NULL DEFAULT '',
  stock          INT UNSIGNED NOT NULL DEFAULT 0,
  price          INT NOT NULL DEFAULT 0,
  `usage`        VARCHAR(1000) NOT NULL DEFAULT '',
  specialty_id   VARCHAR(100),
  specialty_name VARCHAR(255),
  entry_date     VARCHAR(255),
  expiry_date    VARCHAR(255),
  status         VARCHAR(255)
) DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_bin;

-- Đơn thuốc: mỗi dòng là một loại thuốc trong một phiếu khám
CREATE TABLE IF NOT EXISTS prescription_items (
  id          BIGINT PRIMARY KEY AUTO_INCREMENT,
  booking_id  VARCHAR(100) NOT NULL,
  medicine_id VARCHAR(100) NOT NULL,                 -- 'custom-...' nếu bác sĩ tự nhập thuốc ngoài kho
  name        VARCHAR(255) NOT NULL,
  quantity    INT NOT NULL,
  dosage      VARCHAR(1000) NOT NULL DEFAULT '',
  instruction VARCHAR(1000) NOT NULL DEFAULT '',
  FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
  KEY idx_prescription_booking (booking_id)
) DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_bin AUTO_ID_CACHE = 1;

CREATE TABLE IF NOT EXISTS test_results (
  patient_id     VARCHAR(100) PRIMARY KEY,
  patient_name   VARCHAR(255) NOT NULL,
  patient_phone  VARCHAR(100) NOT NULL,
  cccd           VARCHAR(255),
  insurance_code VARCHAR(255),
  dob            VARCHAR(255) NOT NULL,
  gender         VARCHAR(255) NOT NULL,
  test_date      VARCHAR(255) NOT NULL,
  department     VARCHAR(255) NOT NULL,
  doctor         VARCHAR(255) NOT NULL,
  parameters     LONGTEXT NOT NULL, -- JSON: các chỉ số xét nghiệm
  imaging_report LONGTEXT,                       -- JSON: chẩn đoán hình ảnh
  conclusion     LONGTEXT NOT NULL,
  doctor_note    LONGTEXT NOT NULL
) DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_bin;

CREATE TABLE IF NOT EXISTS news (
  id             VARCHAR(100) PRIMARY KEY,
  title          VARCHAR(1000) NOT NULL,
  category       VARCHAR(255) NOT NULL,
  summary        LONGTEXT NOT NULL,
  content        LONGTEXT NOT NULL,
  publish_date   VARCHAR(255) NOT NULL,
  read_time      VARCHAR(255) NOT NULL DEFAULT '3 phút đọc',
  image_url      LONGTEXT NOT NULL,
  author         VARCHAR(255),
  views          INT NOT NULL DEFAULT 0,
  likes          INT NOT NULL DEFAULT 0,
  shares         INT NOT NULL DEFAULT 0,
  gallery_images LONGTEXT NOT NULL,  -- JSON: ảnh kèm chú thích
  row_seq        BIGINT NOT NULL AUTO_INCREMENT UNIQUE  -- thứ tự thêm vào
) DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_bin AUTO_ID_CACHE = 1;

CREATE TABLE IF NOT EXISTS settings (
  `key`   VARCHAR(100) PRIMARY KEY,
  value   LONGTEXT NOT NULL                        -- JSON
) DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_bin;
