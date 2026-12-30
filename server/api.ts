import { randomUUID } from 'node:crypto';
import { promisify } from 'node:util';
import { gzip } from 'node:zlib';
import { Router, type NextFunction, type Request, type Response } from 'express';
import type { Booking, Doctor, Schedule, UserAccount } from '../src/types.js';
import { nowLocalTime, todayLocalIso } from '../src/utils/date.js';
import {
  validateBhyt,
  validateIdentityFlexible,
  validatePassword,
  validatePhoneFlexible,
} from '../src/utils/validation.js';
import {
  accountFromToken,
  createSession,
  deleteSession,
  hashPassword,
  publicAccount,
  verifyPassword,
} from './auth.js';
import {
  createBooking,
  deleteBooking,
  findBookings,
  getBooking,
  recordExamination,
  updateBooking,
  updateMedicalRecord,
  visibleBookings,
} from './bookings.js';
import { answerChat } from './chat.js';
import {
  all,
  get,
  getSetting,
  getSettings,
  HttpError,
  insert,
  isOnline,
  remove,
  run,
  setSetting,
  transaction,
  update,
  type Row,
  type TableName,
} from './db.js';

type Role = UserAccount['role'];
const STAFF: Role[] = ['Admin', 'Receptionist', 'Doctor'];
const SETTING_KEYS = ['hospitalContact', 'paymentQrCode', 'paymentBankConfig', 'siteContent'];
const DEFAULT_FEE = 120000;
const gzipAsync = promisify(gzip);

const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '');
const tokenOf = (req: Request) => text(req.headers.authorization).replace(/^Bearer\s+/i, '');
const guestKeyOf = (req: Request) => text(req.headers['x-guest-key']).slice(0, 100);
const currentUser = (req: Request) => accountFromToken(tokenOf(req));

async function requireRole(req: Request, ...roles: Role[]): Promise<UserAccount> {
  const user = await currentUser(req);
  if (!user) throw new HttpError(401, 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại!');
  if (!roles.includes(user.role)) throw new HttpError(403, 'Tài khoản của bạn không có quyền thực hiện thao tác này.');
  return user;
}

function check(error: string | null): void {
  if (error) throw new HttpError(400, error);
}

// ----- Báo cho các cửa sổ đang mở biết dữ liệu vừa đổi -----
/** Cửa sổ nào cũng hỏi số phiên bản này vài giây một lần, thấy khác thì tải lại dữ liệu. */
const VERSION_KEY = 'data_version';
const markChanged = () => setSetting(VERSION_KEY, randomUUID());
const pollSeconds = () => (isOnline() ? 10 : 3);

// ----- Giới hạn số lần thử để chống dò mật khẩu / dò hồ sơ -----
const attempts = new Map<string, { count: number; resetAt: number }>();
function limitAttempts(key: string, max: number): void {
  const now = Date.now();
  if (attempts.size > 5000) attempts.clear();
  const entry = attempts.get(key);
  if (!entry || entry.resetAt < now) {
    attempts.set(key, { count: 1, resetAt: now + 5 * 60_000 });
  } else if (++entry.count > max) {
    throw new HttpError(429, 'Bạn thao tác quá nhiều lần. Vui lòng thử lại sau 5 phút.');
  }
}

export const api = Router();

type Handler = (req: Request, res: Response, next: NextFunction) => Promise<unknown>;

/** Lỗi trong hàm bất đồng bộ được chuyển tới apiErrorHandler. */
const handle = (work: Handler) => (req: Request, res: Response, next: NextFunction) => {
  work(req, res, next).catch(next);
};

/** Mọi thay đổi dữ liệu thành công đều báo cho các cửa sổ khác tải lại. */
function mutate(work: (req: Request) => Promise<unknown>) {
  return handle(async (req, res) => {
    const result = await work(req);
    await markChanged();
    res.json(result ?? { ok: true });
  });
}

api.get('/health', handle(async (_req, res) => {
  await getSetting('seeded_at');
  res.json({ ok: true, database: isOnline() ? 'tidb' : 'sqlite', aiConfigured: Boolean(process.env.GEMINI_API_KEY) });
}));

api.get('/version', handle(async (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json({ version: (await getSetting(VERSION_KEY)) ?? '' });
}));

async function visibleAccounts(user: UserAccount | null): Promise<UserAccount[]> {
  if (!user) return [];
  if (user.role === 'Admin') return (await all('SELECT * FROM accounts ORDER BY rowid')).map(publicAccount);
  if (user.role === 'Patient') return [user];
  return (await all("SELECT * FROM accounts WHERE role = 'Patient' OR id = ? ORDER BY rowid", user.id)).map(publicAccount);
}

/** Trên máy thì hiện khung đăng nhập mẫu; trên web công khai chỉ hiện khi bật SHOW_DEMO_LOGIN=true. */
function showDemoLogin(): boolean {
  const setting = (process.env.SHOW_DEMO_LOGIN || '').trim().toLowerCase();
  return process.env.VERCEL ? setting === 'true' : setting !== 'false';
}

/** Toàn bộ dữ liệu mà người đang gọi được phép xem. */
api.get('/state', handle(async (req, res) => {
  // Đọc phiên bản trước để không bỏ sót thay đổi xảy ra trong lúc đang đọc dữ liệu.
  const [user, saved] = await Promise.all([currentUser(req), getSettings()]);
  const showDemo = showDemoLogin();
  const [departments, doctors, medicines, schedules, news, accounts, bookings, demoDoctors] = await Promise.all([
    all('SELECT * FROM departments ORDER BY rowid'),
    all('SELECT * FROM doctors ORDER BY rowid'),
    all('SELECT * FROM medicines ORDER BY id'),
    all('SELECT * FROM schedules ORDER BY date, time_slot, id'),
    all('SELECT * FROM news ORDER BY rowid DESC'),
    visibleAccounts(user),
    visibleBookings(user, guestKeyOf(req)),
    showDemo
      ? all("SELECT username, full_name FROM accounts WHERE role = 'Doctor' AND status = 'Active' ORDER BY rowid")
      : [],
  ]);
  const body = JSON.stringify({
    me: user,
    departments,
    doctors,
    medicines,
    schedules,
    news,
    accounts,
    bookings,
    settings: Object.fromEntries(SETTING_KEYS.map((key) => [key, saved[key]])),
    demoLogin: { enabled: showDemo, doctors: demoDoctors },
    version: saved[VERSION_KEY] ?? '',
    pollSeconds: pollSeconds(),
  });
  res.setHeader('Cache-Control', 'no-store');
  res.type('json');
  // Nén lại vì Vercel chỉ cho mỗi phản hồi tối đa 4,5 MB.
  if (req.acceptsEncodings('gzip')) {
    res.setHeader('Content-Encoding', 'gzip');
    res.send(await gzipAsync(body));
  } else {
    res.send(body);
  }
}));

// ----- Đăng nhập, đăng ký, hồ sơ cá nhân -----
async function assertLoginNameFree(names: string[], exceptId = ''): Promise<void> {
  for (const name of names.filter(Boolean)) {
    if (await get('SELECT id FROM accounts WHERE id <> ? AND (lower(username) = lower(?) OR phone = ?)', exceptId, name, name)) {
      throw new HttpError(409, 'Tên đăng nhập hoặc số điện thoại này đã được tài khoản khác sử dụng!');
    }
  }
}

function accountFields(body: Row): Row {
  const cccd = text(body.cccd).toUpperCase();
  const insuranceCode = text(body.insuranceCode).toUpperCase();
  check(validateIdentityFlexible(cccd));
  check(validateBhyt(insuranceCode));
  if (!text(body.fullName)) throw new HttpError(400, 'Vui lòng nhập họ và tên!');
  return {
    fullName: text(body.fullName),
    phone: text(body.phone),
    email: text(body.email),
    cccd,
    insuranceCode,
    gender: text(body.gender) || null,
    dob: text(body.dob),
    address: text(body.address),
  };
}

async function createAccount(fields: Row, password: string, prefix: string): Promise<UserAccount> {
  check(validatePassword(password));
  await assertLoginNameFree([fields.username, fields.phone]);
  const id = `${prefix}-${randomUUID().slice(0, 8).toUpperCase()}`;
  await insert('accounts', { ...fields, id, passwordHash: hashPassword(password) });
  return publicAccount((await get('SELECT * FROM accounts WHERE id = ?', id))!);
}

api.post('/auth/login', handle(async (req, res) => {
  const username = text(req.body.username);
  const role = text(req.body.role);
  const password = text(req.body.password);
  const attemptKey = `login:${req.ip}:${username.toLowerCase()}`;
  limitAttempts(attemptKey, 10);
  const account = await get(
    "SELECT * FROM accounts WHERE role = ? AND (lower(username) = lower(?) OR (role = 'Patient' AND phone = ?))",
    role,
    username,
    username
  );
  if (!account) throw new HttpError(401, 'Tài khoản không chính xác hoặc không đúng vai trò lựa chọn!');
  if (!verifyPassword(password, account.passwordHash)) throw new HttpError(401, 'Mật khẩu không chính xác!');
  if (account.status === 'Locked') throw new HttpError(403, 'Tài khoản của bạn đã bị khóa bởi quản trị viên!');
  attempts.delete(attemptKey);
  res.json({ token: await createSession(account.id), user: publicAccount(account) });
}));

api.post('/auth/register', mutate(async (req) => {
  const phone = text(req.body.phone);
  check(validatePhoneFlexible(phone));
  const user = await createAccount(
    { ...accountFields(req.body), phone, username: phone, role: 'Patient', status: 'Active' },
    text(req.body.password),
    'ACC-PAT'
  );
  return { token: await createSession(user.id), user };
}));

api.post('/auth/logout', handle(async (req, res) => {
  await deleteSession(tokenOf(req));
  res.json({ ok: true });
}));

api.put('/me', mutate(async (req) => {
  const user = await requireRole(req, 'Patient', ...STAFF);
  const fields = accountFields(req.body);
  check(validatePhoneFlexible(fields.phone));
  await assertLoginNameFree([fields.phone], user.id);

  const newPassword = text(req.body.newPassword);
  if (newPassword) {
    const { passwordHash } = (await get('SELECT password_hash FROM accounts WHERE id = ?', user.id))!;
    if (!verifyPassword(text(req.body.currentPassword), passwordHash)) {
      throw new HttpError(400, 'Mật khẩu hiện tại không chính xác!');
    }
    check(validatePassword(newPassword));
    fields.passwordHash = hashPassword(newPassword);
  }
  if (user.role === 'Patient') fields.username = fields.phone;

  await transaction(async () => {
    if (user.role === 'Patient') {
      // Phiếu khám cũ của bệnh nhân được gắn vào tài khoản và cập nhật theo thông tin mới.
      for (const b of await visibleBookings(user, '')) {
        if (b.status === 'Cancelled') continue;
        await update('bookings', b.id, {
          patientAccountId: user.id,
          patientPhone: fields.phone,
          ...(b.status === 'Completed'
            ? {}
            : {
                patientName: fields.fullName,
                patientEmail: fields.email,
                dob: fields.dob || undefined,
                gender: fields.gender || undefined,
                cccd: fields.cccd || undefined,
                insuranceCode: fields.insuranceCode || undefined,
              }),
        });
      }
    }
    await update('accounts', user.id, fields);
  });
  return publicAccount((await get('SELECT * FROM accounts WHERE id = ?', user.id))!);
}));

// ----- Phiếu khám -----
async function canManageOwnBooking(req: Request, user: UserAccount | null, id: string): Promise<boolean> {
  const guestKey = guestKeyOf(req);
  return (
    (user?.role === 'Patient' && (await visibleBookings(user, '')).some((b) => b.id === id)) ||
    (guestKey !== '' && (await findBookings('id = ? AND guest_key = ?', id, guestKey)).length > 0)
  );
}

function bookingFields(body: Row): Row {
  const required = ['patientName', 'patientPhone', 'dob', 'gender', 'appointmentDate', 'appointmentTime', 'departmentId', 'departmentName'];
  if (required.some((key) => !text(body[key]))) throw new HttpError(400, 'Vui lòng điền đầy đủ thông tin đặt lịch!');
  check(validatePhoneFlexible(text(body.patientPhone)));
  check(validateIdentityFlexible(text(body.cccd)));
  check(validateBhyt(text(body.insuranceCode)));
  if (!/^\d{4}-\d{2}-\d{2}$/.test(body.appointmentDate)) throw new HttpError(400, 'Ngày khám không hợp lệ!');
  return body;
}

api.post('/bookings', mutate(async (req) => {
  const user = await currentUser(req);
  const isStaff = Boolean(user && user.role !== 'Patient');
  const body = bookingFields(req.body);
  if (!isStaff) {
    if (body.appointmentDate < todayLocalIso()) throw new HttpError(400, 'Ngày khám phải từ hôm nay trở đi!');
    if (body.appointmentDate === todayLocalIso() && body.appointmentTime <= nowLocalTime()) {
      throw new HttpError(400, 'Khung giờ này đã qua. Vui lòng chọn giờ khác hoặc ngày khác!');
    }
    limitAttempts(`booking:${req.ip}`, 30);
  }
  return createBooking(
    {
      ...(body as Booking),
      paymentMethod: undefined,
      paymentAmount: isStaff ? Number(body.paymentAmount) || 0 : 0,
      patientAccountId: isStaff ? undefined : user?.id,
    },
    isStaff ? '' : guestKeyOf(req)
  );
}));

api.patch('/bookings/:id', mutate(async (req) => {
  await requireRole(req, 'Admin', 'Receptionist');
  const allowed = [
    'patientName', 'patientPhone', 'patientEmail', 'dob', 'gender', 'cccd', 'insuranceCode', 'departmentId',
    'departmentName', 'doctorId', 'doctorName', 'appointmentDate', 'appointmentTime', 'reason', 'status', 'paymentAmount',
  ];
  const changes = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)));
  return updateBooking(req.params.id, changes);
}));

api.post('/bookings/:id/status', mutate(async (req) => {
  const { id } = req.params;
  const status = text(req.body.status) as Booking['status'];
  const user = await currentUser(req);
  if (!user || user.role === 'Patient') {
    if (!(await canManageOwnBooking(req, user, id))) throw new HttpError(403, 'Bạn không có quyền với phiếu khám này.');
    if (status !== 'Cancelled' || !['Pending', 'Confirmed'].includes((await getBooking(id)).status)) {
      throw new HttpError(409, 'Phiếu khám đã được tiếp nhận nên không thể tự hủy. Vui lòng liên hệ lễ tân.');
    }
  }
  return updateBooking(id, { status });
}));

api.post('/bookings/:id/checkin', mutate(async (req) => {
  await requireRole(req, ...STAFF);
  const { status } = await getBooking(req.params.id);
  if (status === 'Completed' || status === 'Cancelled') {
    throw new HttpError(409, 'Phiếu khám đã hoàn tất hoặc đã hủy, không thể tiếp nhận.');
  }
  return updateBooking(req.params.id, { status: 'Checked-In' });
}));

api.post('/bookings/:id/examination', mutate(async (req) => {
  await requireRole(req, 'Doctor');
  const { symptoms, diagnosis, doctorNote, medicines, images } = req.body;
  return recordExamination(req.params.id, {
    symptoms: text(symptoms),
    diagnosis: text(diagnosis),
    doctorNote: text(doctorNote),
    medicines: Array.isArray(medicines) ? medicines : [],
    images: Array.isArray(images) ? images : [],
  });
}));

api.post('/bookings/:id/payment', mutate(async (req) => {
  const { id } = req.params;
  const user = await requireRole(req, 'Admin', 'Receptionist', 'Patient');
  if (user.role === 'Patient' && !(await canManageOwnBooking(req, user, id))) {
    throw new HttpError(403, 'Bạn không có quyền với phiếu khám này.');
  }
  const booking = await getBooking(id);
  if (booking.paymentStatus === 'Paid') throw new HttpError(409, 'Phiếu khám này đã được thanh toán.');
  // Bệnh nhân không được tự quyết định số tiền; lấy theo số tiền ghi trên phiếu.
  const amount = user.role === 'Patient' ? booking.paymentAmount || DEFAULT_FEE : Number(req.body.amount) || DEFAULT_FEE;
  await update('bookings', id, {
    paymentStatus: 'Paid',
    paymentMethod: text(req.body.method) || 'Tiền mặt',
    paymentAmount: amount,
  });
  return getBooking(id);
}));

api.put('/bookings/:id/record', mutate(async (req) => {
  await requireRole(req, 'Admin');
  await updateMedicalRecord(req.params.id, req.body);
}));

api.delete('/bookings/:id', mutate(async (req) => {
  await requireRole(req, 'Admin');
  await deleteBooking(req.params.id);
}));

api.get('/lookup', handle(async (req, res) => {
  limitAttempts(`lookup:${req.ip}`, 30);
  const term = text(req.query.term).toUpperCase();
  if (!term) throw new HttpError(400, 'Vui lòng nhập mã cần tra cứu.');
  const testResults = await all(
    'SELECT * FROM test_results WHERE upper(patient_id) = ? OR patient_phone = ? OR cccd = ? OR insurance_code = ?',
    term, term, term, term
  );
  const bookings = await findBookings(
    "status = 'Completed' AND (upper(id) = ? OR patient_phone = ? OR cccd = ? OR insurance_code = ?)",
    term, term, term, term
  );
  res.json({ testResults, bookings });
}));

// ----- Tin tức: lượt xem, thích, chia sẻ (ai cũng gọi được) -----
const NEWS_COUNTERS: Record<string, string> = {
  view: 'views = views + 1',
  like: 'likes = likes + 1',
  unlike: 'likes = CASE WHEN likes > 0 THEN likes - 1 ELSE 0 END',
  share: 'shares = shares + 1',
};
api.post('/news/:id/:action', handle(async (req, res, next) => {
  const change = Object.hasOwn(NEWS_COUNTERS, req.params.action) && NEWS_COUNTERS[req.params.action];
  if (!change) return next();
  await run(`UPDATE news SET ${change} WHERE id = ?`, req.params.id);
  res.json({ ok: true });
}));

// ----- Trợ lý AI -----
api.post('/chat-diagnosis', handle(async (req, res) => {
  limitAttempts(`chat:${req.ip}`, 60);
  await answerChat(req, res, await currentUser(req));
}));

// ----- Danh mục quản trị -----
api.put('/settings/:key', mutate(async (req) => {
  await requireRole(req, 'Admin');
  if (!SETTING_KEYS.includes(req.params.key)) throw new HttpError(404, 'Không có mục cài đặt này.');
  await setSetting(req.params.key, req.body.value);
}));

api.post('/accounts', mutate(async (req) => {
  await requireRole(req, 'Admin');
  const username = text(req.body.username);
  if (!username) throw new HttpError(400, 'Vui lòng nhập tên tài khoản!');
  return createAccount(
    { ...accountFields(req.body), username, role: req.body.role, specialtyId: text(req.body.specialtyId) || null, status: 'Active' },
    text(req.body.password),
    'ACC'
  );
}));

api.put('/accounts/:id', mutate(async (req) => {
  const admin = await requireRole(req, 'Admin');
  const { id } = req.params;
  const username = text(req.body.username);
  if (!username) throw new HttpError(400, 'Vui lòng nhập tên tài khoản!');
  if (id === admin.id && (req.body.role !== 'Admin' || req.body.status !== 'Active')) {
    throw new HttpError(409, 'Bạn không thể tự khóa hoặc tự bỏ quyền quản trị của chính mình.');
  }
  const fields: Row = {
    ...accountFields(req.body),
    username,
    role: req.body.role,
    status: req.body.status,
    specialtyId: text(req.body.specialtyId) || null,
  };
  await assertLoginNameFree([username, fields.phone], id);
  const password = text(req.body.password);
  if (password) {
    check(validatePassword(password));
    fields.passwordHash = hashPassword(password);
  }
  await update('accounts', id, fields);
  // Đổi mật khẩu hộ hoặc khóa tài khoản thì các phiên đăng nhập cũ hết hiệu lực.
  if (id !== admin.id && (password || fields.status === 'Locked')) await run('DELETE FROM sessions WHERE account_id = ?', id);
}));

api.delete('/accounts/:id', mutate(async (req) => {
  const admin = await requireRole(req, 'Admin');
  if (admin.id === req.params.id) throw new HttpError(409, 'Bạn không thể xóa tài khoản đang đăng nhập.');
  await remove('accounts', req.params.id);
}));

const CATALOGS: Record<string, { table: TableName; label: string; editors: Role[] }> = {
  departments: { table: 'departments', label: 'chuyên khoa', editors: ['Admin'] },
  doctors: { table: 'doctors', label: 'bác sĩ', editors: ['Admin', 'Doctor'] },
  medicines: { table: 'medicines', label: 'thuốc', editors: ['Admin'] },
  schedules: { table: 'schedules', label: 'ca trực', editors: STAFF },
  news: { table: 'news', label: 'bài viết', editors: ['Admin'] },
};

function catalogOf(req: Request) {
  const { catalog } = req.params;
  if (!Object.hasOwn(CATALOGS, catalog)) throw new HttpError(404, 'Không tìm thấy endpoint API yêu cầu.');
  return CATALOGS[catalog];
}

api.post('/:catalog', mutate(async (req) => {
  const { table, label } = catalogOf(req);
  await requireRole(req, 'Admin');
  const id = text(req.body.id) || `${table}-${randomUUID().slice(0, 8)}`;
  if (await get(`SELECT id FROM ${table} WHERE id = ?`, id)) throw new HttpError(409, `Mã ${label} "${id}" đã tồn tại!`);
  await insert(table, { ...req.body, id });
  return { id };
}));

api.put('/:catalog/:id', mutate(async (req) => {
  const { table, editors } = catalogOf(req);
  const user = await requireRole(req, ...editors);
  const { id } = req.params;
  let changes: Row = { ...req.body };

  if (table === 'doctors' && user.role === 'Doctor') {
    const doctor = await get<Doctor>('SELECT * FROM doctors WHERE id = ?', id);
    const names = [doctor?.id, doctor?.doctorCode].map((v) => v?.toLowerCase());
    if (!doctor || (!names.includes(user.username.toLowerCase()) && doctor.name !== user.fullName)) {
      throw new HttpError(403, 'Bạn chỉ được cập nhật tình trạng làm việc của chính mình.');
    }
    changes = { workStatus: req.body.workStatus };
  }
  if (table === 'schedules') {
    // Số bệnh nhân đã đặt do server tự đếm, không nhận từ giao diện.
    delete changes.currentPatients;
    if (user.role !== 'Admin') changes = { status: (req.body as Schedule).status };
  }
  if (table === 'news') {
    delete changes.views;
    delete changes.likes;
    delete changes.shares;
  }
  if (table === 'medicines' && changes.stock !== undefined && changes.status !== 'Ngừng cung cấp') {
    // Tình trạng còn/hết luôn khớp với số tồn kho.
    changes.status = Number(changes.stock) > 0 ? 'Còn hàng' : 'Hết hàng';
  }
  await update(table, id, changes);
}));

api.delete('/:catalog/:id', mutate(async (req) => {
  const { table } = catalogOf(req);
  await requireRole(req, 'Admin');
  const { id } = req.params;
  if (table === 'departments' && await get('SELECT id FROM doctors WHERE specialty_id = ?', id)) {
    throw new HttpError(409, 'Chuyên khoa này còn bác sĩ. Hãy chuyển hoặc xóa bác sĩ trước khi xóa chuyên khoa.');
  }
  await remove(table, id);
}));

api.use((_req, res) => {
  res.status(404).json({ error: 'Không tìm thấy endpoint API yêu cầu.' });
});

/** Database từ chối vì trùng mã, thiếu cột bắt buộc, giá trị quá dài hoặc sai kiểu. */
function isInvalidData(err: any): boolean {
  if (err?.code === 'ERR_SQLITE_ERROR') return /constraint/i.test(String(err.message));
  return /^(ER_DUP_ENTRY|ER_BAD_NULL_ERROR|ER_NO_DEFAULT_FOR_FIELD|ER_DATA_TOO_LONG|ER_DATA_OUT_OF_RANGE|ER_WARN_DATA_OUT_OF_RANGE|ER_NO_REFERENCED_ROW_2|WARN_DATA_TRUNCATED|ER_TRUNCATED_WRONG_VALUE.*)$/.test(String(err?.code));
}

export function apiErrorHandler(err: any, _req: Request, res: Response, next: NextFunction): void {
  if (res.headersSent) return next(err);
  if (err instanceof HttpError) {
    res.status(err.status).json({ error: err.message });
  } else if (err?.type === 'entity.too.large') {
    res.status(413).json({ error: 'Dữ liệu gửi lên vượt quá kích thước cho phép.' });
  } else if (err?.type === 'entity.parse.failed') {
    res.status(400).json({ error: 'Dữ liệu JSON gửi lên không hợp lệ.' });
  } else if (isInvalidData(err)) {
    console.error('Dữ liệu vi phạm ràng buộc database:', err.message);
    res.status(400).json({ error: 'Dữ liệu không hợp lệ, quá dài hoặc còn thiếu thông tin bắt buộc.' });
  } else if (isOnline() && /ER_ACCESS_DENIED|ENOTFOUND|ECONNREFUSED|ETIMEDOUT|EAI_AGAIN|HANDSHAKE|certificate/i.test(`${err?.code} ${err?.message}`)) {
    console.error('Không kết nối được TiDB Cloud:', err);
    res.status(503).json({
      error: 'Không kết nối được database online. Hãy kiểm tra lại TIDB_HOST, TIDB_USER và TIDB_PASSWORD rồi Redeploy.',
    });
  } else {
    console.error('Lỗi API:', err);
    res.status(500).json({ error: 'Lỗi xử lý yêu cầu trên máy chủ.' });
  }
}
