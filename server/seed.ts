import { DEPARTMENTS, DOCTORS, NEWS_ARTICLES, TEST_RESULTS } from '../src/data.js';
import {
  DEFAULT_HOSPITAL_CONTACT,
  DEFAULT_PAYMENT_BANK_CONFIG,
  DEFAULT_PAYMENT_QR_CODE,
  DEFAULT_SITE_CONTENT,
} from '../src/siteDefaults.js';
import type { Booking, Doctor, UserAccount } from '../src/types.js';
import { hashPassword } from './auth.js';
import { bookingRow, QUEUE_PREFIX } from './bookings.js';
import { createTables, getSetting, insertStatements, runBatch, type Row, type Statement } from './db.js';
import { DEFAULT_ACCOUNTS, DEFAULT_BOOKINGS } from './defaultData.js';
import { SAMPLE_MEDICINES } from './medicinesData.js';
import { EXTRA_NEWS } from './newsData.js';
import { pastBookings, samplePatients, sampleSchedules, sampleTestResults, upcomingBookings } from './sampleData.js';
import { SEED_50_BOOKINGS, SEED_50_PATIENT_ACCOUNTS } from './seedPatientsData.js';

const PATIENTS = 200;
const PAST_BOOKINGS = 620;
const UPCOMING_BOOKINGS = 90;
const TEST_RESULT_COUNT = 90;

/** Tạo bảng và nạp dữ liệu mẫu đúng một lần, khi database còn mới. Trả về true nếu vừa nạp. */
export async function prepareDatabase(): Promise<boolean> {
  if (await isSeeded()) return false;
  await createTables();
  try {
    await runBatch(await sampleDataStatements());
    return true;
  } catch (error) {
    // Hai máy chủ cùng khởi động: máy kia đã nạp xong trước thì dùng luôn dữ liệu đó.
    if (await isSeeded()) return false;
    throw error;
  }
}

async function isSeeded(): Promise<boolean> {
  try {
    return Boolean(await getSetting('seeded_at'));
  } catch (error) {
    if (/no such table|ER_NO_SUCH_TABLE/i.test(`${(error as any)?.code} ${error}`)) return false;
    throw error;
  }
}

/** Toàn bộ dữ liệu mẫu dưới dạng một loạt lệnh INSERT, chạy trong cùng một khối. */
async function sampleDataStatements(): Promise<Statement[]> {
  const settings = {
    // Đứng đầu: khóa chính này chặn việc nạp dữ liệu hai lần.
    seeded_at: new Date().toISOString(),
    write_lock: true,
    hospitalContact: DEFAULT_HOSPITAL_CONTACT,
    paymentQrCode: DEFAULT_PAYMENT_QR_CODE,
    paymentBankConfig: DEFAULT_PAYMENT_BANK_CONFIG,
    siteContent: DEFAULT_SITE_CONTENT,
  };
  const statements: Statement[] = Object.entries(settings).map(([key, value]) => ({
    sql: 'INSERT INTO settings (`key`, `value`) VALUES (?, ?)',
    args: [key, JSON.stringify(value)],
  }));
  const add = async (...args: Parameters<typeof insertStatements>) => {
    statements.push(...(await insertStatements(...args)));
  };

  await add('departments', DEPARTMENTS);
  const doctors: Doctor[] = DOCTORS.map((d, idx) => ({
    ...d,
    doctorCode: d.doctorCode || `BS${101 + idx}`,
    room: d.room || `Phòng ${101 + idx * 5}`,
    currentSchedule: ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6'],
    workStatus: d.workStatus || 'Đang làm việc',
  }));
  await add('doctors', doctors);
  await add('medicines', SAMPLE_MEDICINES);
  // Bài cũ vào trước để bài mới nhất nằm trên cùng.
  await add('news', [...EXTRA_NEWS, ...NEWS_ARTICLES].reverse());

  const newPatients = samplePatients(PATIENTS);
  // Tài khoản mẫu dùng chung vài mật khẩu nên chỉ băm mỗi mật khẩu một lần cho nhanh.
  const hashes = new Map<string, string>();
  const accounts = [...DEFAULT_ACCOUNTS, ...SEED_50_PATIENT_ACCOUNTS, ...newPatients].map((acc: UserAccount) => {
    const password = acc.password!;
    if (!hashes.has(password)) hashes.set(password, hashPassword(password));
    return { ...acc, passwordHash: hashes.get(password) };
  });
  await add('accounts', accounts);

  const patients = [...SEED_50_PATIENT_ACCOUNTS, ...newPatients];
  const schedules = sampleSchedules(doctors);
  const upcoming = upcomingBookings(UPCOMING_BOOKINGS, patients, schedules);
  await add('schedules', schedules);

  const past = pastBookings(PAST_BOOKINGS, patients, doctors);
  const patientByPhone = new Map(DEFAULT_ACCOUNTS.filter((a) => a.phone).map((a) => [a.phone, a.id]));
  const known = [...DEFAULT_BOOKINGS, ...SEED_50_BOOKINGS].map((b) => ({
    ...b,
    patientAccountId: b.patientAccountId || patientByPhone.get(b.patientPhone),
  }));
  // Đánh số thứ tự theo từng khoa trong từng ngày, theo giờ hẹn.
  const counters = new Map<string, number>();
  const bookings = [...known, ...past, ...upcoming]
    .sort((a, b) => `${a.appointmentDate} ${a.appointmentTime}`.localeCompare(`${b.appointmentDate} ${b.appointmentTime}`))
    .map((b: Booking) => {
      const key = `${b.departmentId}|${b.appointmentDate}`;
      const next = (counters.get(key) || 0) + 1;
      counters.set(key, next);
      return { ...b, queueNumber: `${QUEUE_PREFIX[b.departmentId] || 'QT'}-${String(next).padStart(2, '0')}` };
    });
  await add('bookings', bookings.map(bookingRow));
  await add(
    'prescription_items',
    bookings.flatMap((b): Row[] =>
      (b.examinationResult?.medicines || []).map((item) => ({ ...item, id: undefined, bookingId: b.id }))
    )
  );

  await add('test_results', [...TEST_RESULTS, ...sampleTestResults(TEST_RESULT_COUNT, [...SEED_50_BOOKINGS, ...past])]);
  return statements;
}
