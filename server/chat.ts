import type { Request, Response } from 'express';
import type { Department, Doctor, HospitalContact, NewsArticle, Schedule, UserAccount } from '../src/types.js';
import { todayLocalIso } from '../src/utils/date.js';
import { basicAnswer } from './basicAssistant.js';
import { visibleBookings } from './bookings.js';
import { handleChatDiagnosis } from './chatAssistant.js';
import { all, getSetting, HttpError } from './db.js';

function openSchedules(): Promise<Schedule[]> {
  return all<Schedule>(
    "SELECT * FROM schedules WHERE date >= ? AND status = 'Đang mở' AND current_patients < max_patients ORDER BY date, time_slot, id",
    todayLocalIso()
  );
}

const slotLine = (s: Schedule) =>
  `${s.date} | ${s.timeSlot} (${s.shiftType || 'Ca khám'}) | ${s.doctorName} | ${s.departmentName || ''} | Phòng: ${s.room || 'Theo phân công'} | Còn ${s.maxPatients - s.currentPatients}/${s.maxPatients} lượt`;

async function patientSummary(user: UserAccount | null): Promise<string> {
  if (!user) return '';
  if (user.role !== 'Patient') return `Người dùng là nhân sự bệnh viện: ${user.fullName} (${user.role}).`;
  const lines = (await visibleBookings(user, ''))
    .slice(0, 4)
    .map((b) => `Phiếu ${b.id}: ${b.appointmentTime} ngày ${b.appointmentDate} | ${b.departmentName} | ${b.doctorName} | ${b.status}`);
  return `Bệnh nhân: ${user.fullName}. ${lines.length ? `Lịch khám gần đây: ${lines.join('; ')}` : 'Chưa có lịch khám nào.'}`;
}

/** Trợ lý trả lời dựa trên dữ liệu đọc trực tiếp từ database tại thời điểm hỏi. */
export async function answerChat(req: Request, res: Response, user: UserAccount | null): Promise<void> {
  const message = typeof req.body?.message === 'string' ? req.body.message.trim().slice(0, 1500) : '';
  if (!message) throw new HttpError(400, 'Vui lòng nhập nội dung triệu chứng hoặc câu hỏi.');

  const [departments, doctors, slots, contact] = await Promise.all([
    all<Department>('SELECT * FROM departments ORDER BY rowid'),
    all<Doctor>('SELECT * FROM doctors ORDER BY rowid'),
    openSchedules(),
    getSetting<HospitalContact>('hospitalContact'),
  ]);
  const basic = () => basicAnswer(message, { departments, doctors, slots, contact: contact! });

  if (!process.env.GEMINI_API_KEY) {
    res.json(basic());
    return;
  }

  const news = await all<NewsArticle>('SELECT * FROM news ORDER BY rowid DESC LIMIT 5');
  req.body = {
    message,
    history: req.body.history,
    departments,
    doctors,
    availableSlotsSummary: slots.slice(0, 12).map((s) => `- ${slotLine(s)}`).join('\n'),
    newsSummary: news.map((n) => `- ${n.title} (${n.publishDate})`).join('\n'),
    patientSummary: await patientSummary(user),
    hospitalContact: contact,
  };
  await handleChatDiagnosis(req, res, basic);
}
