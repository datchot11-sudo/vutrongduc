-- Cấu trúc database Bệnh viện Đa khoa Thủy Nguyên (SQLite)
-- Web tự chạy file này khi tạo database trên máy. Bản online dùng database/schema.tidb.sql.

CREATE TABLE IF NOT EXISTS departments (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  icon        TEXT NOT NULL DEFAULT 'HeartPulse',
  description TEXT NOT NULL DEFAULT '',
  highlights  TEXT NOT NULL DEFAULT '[]',   -- JSON: danh sách điểm nổi bật
  image_url   TEXT NOT NULL DEFAULT '',
  rooms       TEXT NOT NULL DEFAULT '[]'    -- JSON: danh sách phòng khám
);

CREATE TABLE IF NOT EXISTS doctors (
  id               TEXT PRIMARY KEY,
  doctor_code      TEXT,
  name             TEXT NOT NULL,
  title            TEXT NOT NULL DEFAULT '',
  specialty_id     TEXT NOT NULL REFERENCES departments(id) ON DELETE RESTRICT,
  specialty_name   TEXT NOT NULL DEFAULT '',
  image_url        TEXT NOT NULL DEFAULT '',
  experience       TEXT NOT NULL DEFAULT '',
  rating           REAL NOT NULL DEFAULT 5,
  room             TEXT,
  current_schedule TEXT NOT NULL DEFAULT '[]', -- JSON: các ngày làm việc trong tuần
  work_status      TEXT NOT NULL DEFAULT 'Đang làm việc'
);

CREATE TABLE IF NOT EXISTS accounts (
  id             TEXT PRIMARY KEY,
  username       TEXT NOT NULL,
  password_hash  TEXT NOT NULL,              -- băm scrypt, không lưu mật khẩu gốc
  full_name      TEXT NOT NULL,
  role           TEXT NOT NULL CHECK (role IN ('Patient', 'Doctor', 'Receptionist', 'Admin')),
  phone          TEXT,
  email          TEXT,
  cccd           TEXT,
  insurance_code TEXT,
  gender         TEXT,
  dob            TEXT,
  address        TEXT,
  specialty_id   TEXT,
  status         TEXT NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Locked'))
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_accounts_username ON accounts (lower(username));

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS schedules (
  id               TEXT PRIMARY KEY,
  doctor_id        TEXT NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
  doctor_name      TEXT NOT NULL,
  department_id    TEXT,
  department_name  TEXT,
  date             TEXT NOT NULL,            -- yyyy-mm-dd
  time_slot        TEXT NOT NULL,            -- 07:30-08:30
  shift_type       TEXT,
  room             TEXT,
  status           TEXT NOT NULL DEFAULT 'Đang mở',
  note             TEXT,
  max_patients     INTEGER NOT NULL DEFAULT 5,
  current_patients INTEGER NOT NULL DEFAULT 0 CHECK (current_patients >= 0)
);
CREATE INDEX IF NOT EXISTS idx_schedules_date ON schedules (date, doctor_id);

CREATE TABLE IF NOT EXISTS bookings (
  id                 TEXT PRIMARY KEY,
  patient_account_id TEXT REFERENCES accounts(id) ON DELETE SET NULL,
  schedule_id        TEXT REFERENCES schedules(id) ON DELETE SET NULL,
  guest_key          TEXT,                   -- nhận ra khách đặt lịch không cần tài khoản
  patient_name       TEXT NOT NULL,
  patient_phone      TEXT NOT NULL,
  patient_email      TEXT NOT NULL DEFAULT '',
  dob                TEXT NOT NULL,
  gender             TEXT NOT NULL,
  cccd               TEXT,
  insurance_code     TEXT,
  appointment_date   TEXT NOT NULL,
  appointment_time   TEXT NOT NULL,
  department_id      TEXT NOT NULL,
  department_name    TEXT NOT NULL,
  doctor_id          TEXT NOT NULL DEFAULT '',
  doctor_name        TEXT NOT NULL DEFAULT '',
  reason             TEXT NOT NULL DEFAULT '',
  status             TEXT NOT NULL DEFAULT 'Pending'
                     CHECK (status IN ('Pending', 'Confirmed', 'Checked-In', 'Completed', 'Cancelled')),
  queue_number       TEXT NOT NULL,
  created_at         TEXT NOT NULL,
  payment_status     TEXT NOT NULL DEFAULT 'Unpaid' CHECK (payment_status IN ('Unpaid', 'Paid')),
  payment_method     TEXT,
  payment_amount     INTEGER,
  -- Kết quả khám (có giá trị sau khi bác sĩ hoàn tất ca khám)
  exam_symptoms      TEXT,
  exam_diagnosis     TEXT,
  exam_doctor_note   TEXT,
  exam_images        TEXT                    -- JSON: ảnh bệnh án
);
CREATE INDEX IF NOT EXISTS idx_bookings_phone ON bookings (patient_phone);
CREATE INDEX IF NOT EXISTS idx_bookings_date ON bookings (appointment_date, department_id);

CREATE TABLE IF NOT EXISTS medicines (
  id             TEXT PRIMARY KEY,
  name           TEXT NOT NULL,
  type           TEXT NOT NULL DEFAULT '',
  unit           TEXT NOT NULL DEFAULT '',
  stock          INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  price          INTEGER NOT NULL DEFAULT 0,
  usage          TEXT NOT NULL DEFAULT '',
  specialty_id   TEXT,
  specialty_name TEXT,
  entry_date     TEXT,
  expiry_date    TEXT,
  status         TEXT
);

-- Đơn thuốc: mỗi dòng là một loại thuốc trong một phiếu khám
CREATE TABLE IF NOT EXISTS prescription_items (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  booking_id  TEXT NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  medicine_id TEXT NOT NULL,                 -- 'custom-...' nếu bác sĩ tự nhập thuốc ngoài kho
  name        TEXT NOT NULL,
  quantity    INTEGER NOT NULL,
  dosage      TEXT NOT NULL DEFAULT '',
  instruction TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS idx_prescription_booking ON prescription_items (booking_id);

CREATE TABLE IF NOT EXISTS test_results (
  patient_id     TEXT PRIMARY KEY,
  patient_name   TEXT NOT NULL,
  patient_phone  TEXT NOT NULL,
  cccd           TEXT,
  insurance_code TEXT,
  dob            TEXT NOT NULL,
  gender         TEXT NOT NULL,
  test_date      TEXT NOT NULL,
  department     TEXT NOT NULL,
  doctor         TEXT NOT NULL,
  parameters     TEXT NOT NULL DEFAULT '[]', -- JSON: các chỉ số xét nghiệm
  imaging_report TEXT,                       -- JSON: chẩn đoán hình ảnh
  conclusion     TEXT NOT NULL DEFAULT '',
  doctor_note    TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS news (
  id             TEXT PRIMARY KEY,
  title          TEXT NOT NULL,
  category       TEXT NOT NULL,
  summary        TEXT NOT NULL DEFAULT '',
  content        TEXT NOT NULL DEFAULT '',
  publish_date   TEXT NOT NULL,
  read_time      TEXT NOT NULL DEFAULT '3 phút đọc',
  image_url      TEXT NOT NULL DEFAULT '',
  author         TEXT,
  views          INTEGER NOT NULL DEFAULT 0,
  likes          INTEGER NOT NULL DEFAULT 0,
  shares         INTEGER NOT NULL DEFAULT 0,
  gallery_images TEXT NOT NULL DEFAULT '[]'  -- JSON: ảnh kèm chú thích
);

CREATE TABLE IF NOT EXISTS settings (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL                        -- JSON
);
