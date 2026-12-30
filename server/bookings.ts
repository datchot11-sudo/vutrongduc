import type { Booking, PrescriptionItem, Schedule, UserAccount } from '../src/types.js';
import {
  all,
  get,
  HttpError,
  insert,
  insertMany,
  remove,
  run,
  transaction,
  update,
  type Row,
  type SqlValue,
} from './db.js';

export const QUEUE_PREFIX: Record<string, string> = {
  'noi-tong-hop': 'N',
  'ngoai-tong-hop': 'NG',
  'san-phu': 'S',
  'nhi-khoa': 'NH',
  'kham-benh': 'KB',
  'cap-cuu': 'CC',
  'rang-ham-mat': 'RHM',
  'noi-tim-mach-ho-hap': 'TM',
  'tai-mui-hong': 'TMH',
  'chan-doan-hinh-anh': 'HA',
  'xet-nghiem': 'XN',
  'khoa-mat': 'KM',
};

function toBooking(row: Row, items: PrescriptionItem[]): Booking {
  const { examSymptoms, examDiagnosis, examDoctorNote, examImages, guestKey: _hidden, ...booking } = row;
  if (examSymptoms !== undefined || examDiagnosis !== undefined) {
    booking.examinationResult = {
      symptoms: examSymptoms || '',
      diagnosis: examDiagnosis || '',
      doctorNote: examDoctorNote || '',
      medicines: items,
      images: examImages || [],
    };
  }
  return booking as Booking;
}

/** Đọc phiếu khám kèm đơn thuốc. `where` là điều kiện SQL viết sẵn trong code, giá trị truyền qua `params`. */
export async function findBookings(where = '1 = 1', ...params: SqlValue[]): Promise<Booking[]> {
  const [rows, prescriptions] = await Promise.all([
    all(`SELECT * FROM bookings WHERE ${where} ORDER BY rowid DESC`, ...params),
    all(
      `SELECT * FROM prescription_items WHERE booking_id IN (SELECT id FROM bookings WHERE ${where}) ORDER BY id`,
      ...params
    ),
  ]);
  const items = new Map<string, PrescriptionItem[]>();
  prescriptions.forEach(({ id: _id, bookingId, ...item }) => {
    items.set(bookingId, [...(items.get(bookingId) || []), item as PrescriptionItem]);
  });
  return rows.map((row) => toBooking(row, items.get(row.id) || []));
}

export async function getBooking(id: string): Promise<Booking> {
  const [booking] = await findBookings('id = ?', id);
  if (!booking) throw new HttpError(404, 'Không tìm thấy phiếu khám.');
  return booking;
}

function examColumns(exam: NonNullable<Booking['examinationResult']>): Row {
  return {
    examSymptoms: exam.symptoms,
    examDiagnosis: exam.diagnosis,
    examDoctorNote: exam.doctorNote,
    examImages: exam.images || [],
  };
}

async function savePrescription(bookingId: string, items: PrescriptionItem[]): Promise<void> {
  await run('DELETE FROM prescription_items WHERE booking_id = ?', bookingId);
  await insertMany('prescription_items', items.map((item) => ({ ...item, id: undefined, bookingId })));
}

/** Tách phiếu khám thành dòng của bảng bookings (đơn thuốc nằm ở bảng riêng). */
export function bookingRow({ examinationResult: exam, scheduleId, ...fields }: Booking & { guestKey?: string }): Row {
  return { ...fields, scheduleId: scheduleId || null, ...(exam ? examColumns(exam) : {}) };
}

/** Giữ (+1) hoặc trả (-1) một chỗ trong ca trực. */
async function changeSlot(scheduleId: string | undefined, delta: 1 | -1): Promise<void> {
  if (!scheduleId) return;
  const sch = await get<Schedule>('SELECT * FROM schedules WHERE id = ?', scheduleId);
  if (!sch) return;
  if (delta === 1) {
    if (sch.status === 'Tạm hoãn' || sch.status === 'Hoàn thành') {
      throw new HttpError(
        409,
        `Khung giờ "${sch.timeSlot}" của bác sĩ "${sch.doctorName}" đang ở trạng thái "${sch.status}". Vui lòng chọn khung giờ khác!`
      );
    }
    if (sch.status === 'Đã đầy' || sch.currentPatients >= sch.maxPatients) {
      throw new HttpError(
        409,
        `Khung giờ "${sch.timeSlot}" của bác sĩ "${sch.doctorName}" đã đầy (${sch.currentPatients}/${sch.maxPatients} bệnh nhân). Vui lòng chọn khung giờ hoặc bác sĩ khác!`
      );
    }
  }
  const currentPatients = Math.max(0, sch.currentPatients + delta);
  let status = sch.status;
  if (delta === 1 && currentPatients >= sch.maxPatients) status = 'Đã đầy';
  if (delta === -1 && status === 'Đã đầy' && currentPatients < sch.maxPatients) status = 'Đang mở';
  await update('schedules', sch.id, { currentPatients, status });
}

async function nextBookingId(): Promise<string> {
  for (;;) {
    const id = `DK-${Math.floor(100000 + Math.random() * 900000)}`;
    if (!(await get('SELECT id FROM bookings WHERE id = ?', id))) return id;
  }
}

/** Số thứ tự tăng dần theo từng khoa trong từng ngày. */
async function nextQueueNumber(departmentId: string, date: string): Promise<string> {
  const prefix = QUEUE_PREFIX[departmentId] || 'QT';
  const rows = await all('SELECT queue_number FROM bookings WHERE department_id = ? AND appointment_date = ?', departmentId, date);
  const max = rows
    .map((b) => Number(String(b.queueNumber).split('-').pop()) || 0)
    .reduce((a, b) => Math.max(a, b), 0);
  return `${prefix}-${String(max + 1).padStart(2, '0')}`;
}

export type NewBooking = Omit<Booking, 'id' | 'createdAt' | 'status' | 'paymentStatus' | 'queueNumber'>;

export async function createBooking(data: NewBooking, guestKey: string): Promise<Booking> {
  const id = await nextBookingId();
  await transaction(async () => {
    if (data.scheduleId) {
      const sch = await get<Schedule>('SELECT * FROM schedules WHERE id = ?', data.scheduleId);
      if (!sch || sch.date !== data.appointmentDate || (data.doctorId && sch.doctorId !== data.doctorId)) {
        throw new HttpError(409, 'Ca trực đã thay đổi. Vui lòng chọn lại ngày, bác sĩ và khung giờ!');
      }
    }
    const duplicate = await get(
      "SELECT id FROM bookings WHERE patient_phone = ? AND patient_name = ? AND appointment_date = ? AND appointment_time = ? AND status <> 'Cancelled'",
      data.patientPhone,
      data.patientName,
      data.appointmentDate,
      data.appointmentTime
    );
    if (duplicate) {
      throw new HttpError(409, `Bệnh nhân này đã có phiếu ${duplicate.id} vào đúng giờ đó. Vui lòng chọn giờ khác!`);
    }
    await changeSlot(data.scheduleId, 1);
    await insert(
      'bookings',
      bookingRow({
      ...data,
      examinationResult: undefined,
      id,
      guestKey,
      status: 'Pending',
      paymentStatus: 'Unpaid',
      queueNumber: await nextQueueNumber(data.departmentId, data.appointmentDate),
      createdAt: new Date().toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' }),
    })
    );
  });
  return getBooking(id);
}

/** Sửa phiếu; tự giữ hoặc trả chỗ trong ca trực khi hủy, khôi phục, đổi bác sĩ hoặc đổi ngày. */
export async function updateBooking(id: string, changes: Partial<Booking>): Promise<Booking> {
  return transaction(async () => {
    const before = await getBooking(id);
    const { examinationResult: _exam, id: _id, ...fields } = changes;
    const after = { ...before, ...fields };
    const moved =
      after.doctorId !== before.doctorId ||
      after.appointmentDate !== before.appointmentDate ||
      after.appointmentTime !== before.appointmentTime;
    const wasActive = before.status !== 'Cancelled';
    const isActive = after.status !== 'Cancelled';

    if (moved) {
      if (wasActive) await changeSlot(before.scheduleId, -1);
      fields.scheduleId = undefined;
      await update('bookings', id, { scheduleId: null });
    } else if (wasActive !== isActive) {
      await changeSlot(before.scheduleId, isActive ? 1 : -1);
    }
    if (after.departmentId !== before.departmentId || after.appointmentDate !== before.appointmentDate) {
      fields.queueNumber = await nextQueueNumber(after.departmentId, after.appointmentDate);
    }
    await update('bookings', id, fields);
    return getBooking(id);
  });
}

export async function deleteBooking(id: string): Promise<void> {
  await transaction(async () => {
    const booking = await getBooking(id);
    if (booking.status !== 'Cancelled' && booking.status !== 'Completed') await changeSlot(booking.scheduleId, -1);
    await remove('bookings', id);
  });
}

/** Bác sĩ hoàn tất ca khám: lưu bệnh án, đơn thuốc và trừ kho trong cùng một khối. */
export async function recordExamination(id: string, exam: NonNullable<Booking['examinationResult']>): Promise<Booking> {
  return transaction(async () => {
    const booking = await getBooking(id);
    if (booking.status === 'Completed') throw new HttpError(409, 'Phiếu khám này đã được hoàn tất trước đó.');
    if (booking.status === 'Cancelled') throw new HttpError(409, 'Phiếu khám này đã bị hủy.');
    const items = exam.medicines || [];
    for (const item of items) {
      if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
        throw new HttpError(400, `Số lượng thuốc "${item.name}" không hợp lệ.`);
      }
      if (item.medicineId.startsWith('custom-')) continue;
      const taken = await run(
        "UPDATE medicines SET status = CASE WHEN stock = ? THEN 'Hết hàng' ELSE status END, stock = stock - ? WHERE id = ? AND stock >= ?",
        item.quantity,
        item.quantity,
        item.medicineId,
        item.quantity
      );
      if (taken === 0) {
        const med = await get('SELECT stock FROM medicines WHERE id = ?', item.medicineId);
        throw new HttpError(
          409,
          med
            ? `Thuốc "${item.name}" chỉ còn ${med.stock} trong kho, không đủ ${item.quantity} theo đơn. Vui lòng điều chỉnh lại!`
            : `Không thấy thuốc "${item.medicineId}" trong kho!`
        );
      }
    }
    await update('bookings', id, { status: 'Completed', ...examColumns(exam) });
    await savePrescription(id, items);
    return getBooking(id);
  });
}

/** Quản trị viên sửa nội dung bệnh án, giữ nguyên đơn thuốc. */
export async function updateMedicalRecord(id: string, exam: Row): Promise<void> {
  const images = exam.images ?? (await getBooking(id)).examinationResult?.images ?? [];
  await update('bookings', id, examColumns({ ...exam, images } as NonNullable<Booking['examinationResult']>));
}

/** Phiếu khám mà người đang gọi được phép xem. */
export async function visibleBookings(user: UserAccount | null, guestKey: string): Promise<Booking[]> {
  if (user && user.role !== 'Patient') return findBookings();
  if (user) {
    return findBookings(
      "patient_account_id = ? OR (patient_account_id IS NULL AND (patient_phone = ? OR (cccd <> '' AND cccd = ?)))",
      user.id,
      user.phone || user.username,
      user.cccd || ''
    );
  }
  return guestKey ? await findBookings('guest_key = ?', guestKey) : [];
}
