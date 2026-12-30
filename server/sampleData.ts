// Sinh bệnh nhân, phiếu khám và kết quả xét nghiệm mẫu.
// Tên, số điện thoại, CCCD, BHYT đều là dữ liệu giả; bộ số ngẫu nhiên cố định nên lần nào cũng ra kết quả giống nhau.
import type { Booking, Doctor, ParameterResult, Schedule, TestResult, UserAccount } from '../src/types.js';
import { todayLocalIso } from '../src/utils/date.js';
import { PATIENT_BLUEPRINTS, prescriptionFor, type PatientSeedBlueprint } from './seedPatientsData.js';

let state = 20261224;
function random(): number {
  state = (state * 1664525 + 1013904223) % 4294967296;
  return state / 4294967296;
}
const between = (min: number, max: number) => min + Math.floor(random() * (max - min + 1));
const pick = <T,>(list: readonly T[]): T => list[Math.floor(random() * list.length)];

const FAMILY = ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng', 'Vũ', 'Đỗ', 'Bùi', 'Đặng', 'Ngô', 'Đinh', 'Phan', 'Lương', 'Trịnh', 'Đoàn', 'Tạ', 'Mai', 'Cao'];
const MALE = ['Văn Bình', 'Đức Mạnh', 'Quang Huy', 'Minh Đức', 'Tuấn Anh', 'Hữu Nam', 'Xuân Hòa', 'Công Thành', 'Thế Anh', 'Văn Dũng', 'Trung Kiên', 'Gia Huy', 'Bá Lộc', 'Đình Phong', 'Ngọc Sơn', 'Hải Đăng', 'Văn Toàn', 'Mạnh Cường', 'Quốc Bảo', 'Duy Khánh'];
const FEMALE = ['Thị Hoa', 'Thu Hằng', 'Ngọc Lan', 'Thị Mai', 'Minh Tâm', 'Phương Linh', 'Khánh Huyền', 'Thị Loan', 'Thanh Vân', 'Bảo Ngọc', 'Thùy Dung', 'Hồng Phượng', 'Thị Xuân', 'Quỳnh Nga', 'Thảo My', 'Kim Chi', 'Hà My', 'Diệu Linh', 'Thị Nga', 'Lan Phương'];
const PLACES = ['Thủy Sơn', 'Thủy Đường', 'Tân Dương', 'Hoa Động', 'Dương Quan', 'Lâm Động', 'Thiên Hương', 'Kiền Bái', 'Mỹ Đồng', 'Quảng Thanh', 'Lập Lễ', 'Phục Lễ', 'Ngũ Lão', 'Tam Hưng', 'Minh Đức', 'Núi Đèo', 'Hòa Bình', 'Trung Hà', 'An Lư', 'Thủy Triều'];
const HOURS = ['07:30', '08:30', '09:30', '13:30', '14:30', '15:30'] as const;
const BHYT = ['GD', 'DN', 'HT', 'CN', 'HS'];
const METHODS = ['Tiền mặt', 'Chuyển khoản', 'Ví điện tử'] as const;

const EXTRA_CASES: Omit<PatientSeedBlueprint, 'fullName' | 'gender' | 'dob' | 'address'>[] = [
  { deptId: 'kham-benh', symptoms: 'Mệt mỏi, chán ăn, ngủ kém khoảng 2 tuần nay.', diagnosis: 'Suy nhược cơ thể', doctorNote: 'Nghỉ ngơi hợp lý, ăn đủ bữa, ngủ trước 23 giờ. Tái khám nếu sụt cân.', medIndices: [10, 11, 12], dosage: 'Sáng 1 viên', instruction: 'Uống sau ăn sáng', fee: 150000 },
  { deptId: 'kham-benh', symptoms: 'Khám sức khỏe định kỳ, không có triệu chứng bất thường.', diagnosis: 'Sức khỏe bình thường', doctorNote: 'Duy trì tập thể dục, khám lại sau 6-12 tháng.', medIndices: [10], dosage: 'Sáng 1 viên', instruction: 'Uống sau ăn', fee: 200000 },
  { deptId: 'cap-cuu', symptoms: 'Trầy xước cẳng tay và đầu gối do ngã xe máy, tỉnh táo.', diagnosis: 'Đa vết xây xát phần mềm', doctorNote: 'Rửa vết thương bằng nước muối, thay băng hằng ngày. Đến viện ngay nếu đau đầu, nôn.', medIndices: [0, 18], dosage: 'Ngày 2 lần, mỗi lần 1 viên', instruction: 'Uống sau ăn', fee: 250000 },
  { deptId: 'cap-cuu', symptoms: 'Nổi mẩn ngứa toàn thân sau khi ăn hải sản, không khó thở.', diagnosis: 'Phản ứng dị ứng thức ăn mức độ nhẹ', doctorNote: 'Tránh hải sản. Gọi cấp cứu ngay nếu khó thở, sưng môi.', medIndices: [5, 10], dosage: 'Tối 1 viên', instruction: 'Uống trước khi ngủ', fee: 230000 },
  { deptId: 'san-phu', symptoms: 'Khám thai định kỳ tuần 32, thai máy đều.', diagnosis: 'Thai 32 tuần phát triển bình thường', doctorNote: 'Theo dõi cử động thai, khám lại sau 2 tuần.', medIndices: [10, 11], dosage: 'Sáng 1 viên', instruction: 'Uống sau ăn', fee: 200000 },
  { deptId: 'nhi-khoa', symptoms: 'Trẻ sốt 38.5 độ, chảy mũi trong, ho nhẹ 2 ngày.', diagnosis: 'Nhiễm siêu vi đường hô hấp trên', doctorNote: 'Cho trẻ uống nhiều nước, lau mát khi sốt. Tái khám nếu sốt quá 3 ngày hoặc thở nhanh.', medIndices: [22, 12], dosage: 'Theo cân nặng của trẻ', instruction: 'Uống theo hướng dẫn của bác sĩ', fee: 150000 },
  { deptId: 'nhi-khoa', symptoms: 'Trẻ biếng ăn, chậm tăng cân 2 tháng gần đây.', diagnosis: 'Rối loạn ăn uống, nguy cơ suy dinh dưỡng nhẹ', doctorNote: 'Chia nhỏ bữa ăn, bổ sung vi chất, cân lại sau 1 tháng.', medIndices: [12], dosage: 'Theo cân nặng của trẻ', instruction: 'Uống sau ăn', fee: 150000 },
  { deptId: 'rang-ham-mat', symptoms: 'Đau nhức răng hàm dưới khi ăn đồ lạnh.', diagnosis: 'Viêm tủy răng có hồi phục', doctorNote: 'Hẹn điều trị tủy, tránh đồ quá nóng hoặc quá lạnh.', medIndices: [0, 24], dosage: 'Ngày 2 lần, mỗi lần 1 viên', instruction: 'Uống sau ăn no', fee: 220000 },
  { deptId: 'noi-tim-mach-ho-hap', symptoms: 'Tái khám tăng huyết áp, huyết áp tại nhà 135/85 mmHg.', diagnosis: 'Tăng huyết áp đang kiểm soát', doctorNote: 'Tiếp tục thuốc đều, giảm muối, tái khám sau 1 tháng.', medIndices: [26, 11], dosage: 'Tối 1 viên', instruction: 'Uống đúng giờ mỗi ngày', fee: 180000 },
  { deptId: 'tai-mui-hong', symptoms: 'Hắt hơi, chảy nước mũi buổi sáng, ngứa mũi.', diagnosis: 'Viêm mũi dị ứng', doctorNote: 'Rửa mũi nước muối hằng ngày, đeo khẩu trang khi ra bụi.', medIndices: [5, 10], dosage: 'Tối 1 viên', instruction: 'Uống trước khi ngủ', fee: 160000 },
  { deptId: 'noi-tong-hop', symptoms: 'Đầy bụng, ợ chua sau ăn khoảng 1 tháng.', diagnosis: 'Trào ngược dạ dày - thực quản', doctorNote: 'Không nằm ngay sau ăn, kê cao đầu giường, hạn chế cà phê.', medIndices: [8, 9], dosage: 'Sáng 1 viên', instruction: 'Uống trước ăn 30 phút', fee: 180000 },
  { deptId: 'ngoai-tong-hop', symptoms: 'Đau mỏi thắt lưng sau khi bê vật nặng.', diagnosis: 'Đau thắt lưng cấp do căng cơ', doctorNote: 'Tránh mang vác nặng 2 tuần, chườm ấm, tập giãn cơ nhẹ.', medIndices: [20, 11], dosage: 'Ngày 1 viên', instruction: 'Uống sau ăn no', fee: 170000 },
  { deptId: 'xet-nghiem', symptoms: 'Kiểm tra đường huyết và mỡ máu theo yêu cầu.', diagnosis: 'Các chỉ số trong giới hạn cho phép', doctorNote: 'Kiểm tra lại sau 6 tháng.', medIndices: [10], dosage: 'Sáng 1 viên', instruction: 'Uống sau ăn', fee: 280000 },
  { deptId: 'khoa-mat', symptoms: 'Mỏi mắt, nhìn mờ khi làm việc lâu với máy tính.', diagnosis: 'Hội chứng thị giác màn hình', doctorNote: 'Nghỉ mắt 20 giây sau mỗi 20 phút, chớp mắt thường xuyên.', medIndices: [10, 11], dosage: 'Sáng 1 viên', instruction: 'Uống sau ăn', fee: 150000 },
];

const CASES = [...PATIENT_BLUEPRINTS, ...EXTRA_CASES];
const DEPT_WEIGHTS: [string, number][] = [
  ['kham-benh', 9], ['noi-tong-hop', 6], ['noi-tim-mach-ho-hap', 6], ['nhi-khoa', 6], ['san-phu', 5],
  ['tai-mui-hong', 4], ['ngoai-tong-hop', 4], ['rang-ham-mat', 3], ['khoa-mat', 3], ['cap-cuu', 3], ['xet-nghiem', 2],
];
const DEPT_POOL = DEPT_WEIGHTS.flatMap(([id, weight]) => Array<string>(weight).fill(id));

const isoDay = (offset: number) => todayLocalIso(new Date(Date.now() + offset * 86_400_000));
const isWeekend = (iso: string) => [0, 6].includes(new Date(`${iso}T00:00:00Z`).getUTCDay());
const viDate = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d}/${m}/${y}`;
};

const CURRENT_YEAR = Number(todayLocalIso().slice(0, 4));
const ageOf = (p: UserAccount) => CURRENT_YEAR - Number(p.dob!.slice(0, 4));

export function samplePatients(count: number): UserAccount[] {
  return Array.from({ length: count }, (_, i): UserAccount => {
    const gender = random() < 0.46 ? 'Nam' : 'Nữ';
    const age = random() < 0.2 ? between(1, 14) : between(18, 82);
    const year = CURRENT_YEAR - age;
    const dob = `${year}-${String(between(1, 12)).padStart(2, '0')}-${String(between(1, 28)).padStart(2, '0')}`;
    const phone = `0962${String(i + 1).padStart(6, '0')}`;
    const century = year >= 2000 ? (gender === 'Nam' ? 2 : 3) : gender === 'Nam' ? 0 : 1;
    return {
      id: `ACC-PAT-${String(i + 51).padStart(3, '0')}`,
      username: phone,
      fullName: `${pick(FAMILY)} ${pick(gender === 'Nam' ? MALE : FEMALE)}`,
      role: 'Patient',
      phone,
      email: `benhnhan${i + 51}@example.com`,
      cccd: `031${century}${String(year).slice(2)}${String(200001 + i * 211)}`,
      insuranceCode: age < 6 ? `TE1${String(310000000000 + i * 7919)}` : `${pick(BHYT)}4${String(310000000000 + i * 7919)}`,
      gender,
      dob,
      address: `Khu ${between(1, 9)}, ${pick(PLACES)}, Thủy Nguyên, Hải Phòng`,
      status: 'Active',
      password: 'Benhnhan@123',
    };
  });
}

function patientFor(deptId: string, patients: UserAccount[]): UserAccount {
  const fits = patients.filter((p) => {
    const age = ageOf(p);
    if (deptId === 'nhi-khoa') return age <= 15;
    if (deptId === 'san-phu') return p.gender === 'Nữ' && age >= 20 && age <= 42;
    return age >= 16;
  });
  return pick(fits);
}

function baseBooking(id: string, patient: UserAccount, doctor: Doctor, date: string, time: string, reason: string) {
  return {
    id,
    // Khoảng 1/7 là khách đến quầy, chưa có tài khoản.
    patientAccountId: random() < 0.85 ? patient.id : undefined,
    patientName: patient.fullName,
    patientPhone: patient.phone!,
    patientEmail: patient.email || '',
    dob: patient.dob!,
    gender: patient.gender!,
    cccd: patient.cccd,
    insuranceCode: random() < 0.8 ? patient.insuranceCode : undefined,
    appointmentDate: date,
    appointmentTime: time,
    departmentId: doctor.specialtyId,
    departmentName: doctor.specialtyName,
    doctorId: doctor.id,
    doctorName: doctor.name,
    reason,
    queueNumber: '',
  };
}

/** Phiếu khám trong 6 tháng qua, đã khám xong hoặc đã hủy. */
export function pastBookings(count: number, patients: UserAccount[], doctors: Doctor[]): Booking[] {
  const dates = Array.from({ length: 180 }, (_, i) => isoDay(-1 - i));
  return Array.from({ length: count }, (_, i): Booking => {
    const deptId = pick(DEPT_POOL);
    // Hai tháng gần đây đông hơn một chút.
    const open = dates.filter((d) => deptId === 'cap-cuu' || !isWeekend(d));
    const date = open[Math.floor(random() ** 1.4 * open.length)];
    const patient = patientFor(deptId, patients);
    // Ca sản khoa có thai chỉ hợp lý khi thông tin ca bệnh khớp khoa, nên luôn lấy ca của đúng khoa.
    const visit = pick(CASES.filter((c) => c.deptId === deptId));
    const doctor = pick(doctors.filter((d) => d.specialtyId === deptId));
    const booking = baseBooking(`DK-${300001 + i}`, patient, doctor, date, pick(HOURS), visit.symptoms);
    const createdAt = viDate(todayLocalIso(new Date(Date.parse(`${date}T05:00:00Z`) - between(0, 4) * 86_400_000)));
    if (random() < 0.08) return { ...booking, status: 'Cancelled', createdAt, paymentStatus: 'Unpaid', paymentAmount: visit.fee };
    const paid = random() < 0.94;
    return {
      ...booking,
      status: 'Completed',
      createdAt,
      paymentStatus: paid ? 'Paid' : 'Unpaid',
      paymentMethod: paid ? pick(METHODS) : undefined,
      paymentAmount: visit.fee,
      examinationResult: {
        symptoms: visit.symptoms,
        diagnosis: visit.diagnosis,
        doctorNote: visit.doctorNote,
        medicines: prescriptionFor(visit, i),
      },
    };
  });
}

/** Phiếu đặt trước, gắn vào ca trực còn chỗ; số chỗ đã đặt của ca được cộng theo đúng số phiếu. */
export function upcomingBookings(count: number, patients: UserAccount[], schedules: Schedule[]): Booking[] {
  const today = todayLocalIso();
  const result: Booking[] = [];
  const near = schedules.filter((s) => s.date <= isoDay(9) && s.shiftType !== 'Trực đêm');
  // Tài khoản bác sĩ dùng thử luôn có vài bệnh nhân trong ngày để thử phần khám bệnh.
  const demoToday = near.filter((s) => s.date === today && s.doctorId === 'dr-hoai');
  for (let i = 0; result.length < count && i < count * 5; i++) {
    const sch = result.length < 6 && demoToday.length > 0 ? pick(demoToday) : pick(near);
    if (sch.currentPatients >= sch.maxPatients) continue;
    const deptId = sch.departmentId!;
    const visit = pick(CASES.filter((c) => c.deptId === deptId));
    const patient = patientFor(deptId, patients);
    if (result.some((b) => b.patientPhone === patient.phone)) continue;
    const doctor = { id: sch.doctorId, name: sch.doctorName, specialtyId: deptId, specialtyName: sch.departmentName! } as Doctor;
    const isToday = sch.date === today;
    const roll = random();
    const status = isToday ? (roll < 0.45 ? 'Checked-In' : 'Confirmed') : roll < 0.4 ? 'Pending' : 'Confirmed';
    sch.currentPatients += 1;
    if (sch.currentPatients >= sch.maxPatients) sch.status = 'Đã đầy';
    result.push({
      ...baseBooking(`DK-${400001 + result.length}`, patient, doctor, sch.date, sch.timeSlot.slice(0, 5), visit.symptoms),
      scheduleId: sch.id,
      status,
      createdAt: viDate(isoDay(-between(0, 3))),
      paymentStatus: 'Unpaid',
      paymentAmount: visit.fee,
    });
  }
  return result;
}

/** Lịch trực 14 ngày cho mọi bác sĩ: mỗi người 1 buổi/ngày thường, khoa Cấp cứu trực cả tuần. */
export function sampleSchedules(doctors: Doctor[]): Schedule[] {
  const MORNING = ['07:30-08:30', '08:30-09:30', '09:30-10:30'];
  const AFTERNOON = ['13:30-14:30', '14:30-15:30', '15:30-16:30'];
  const list: Schedule[] = [];
  const add = (doctor: Doctor, date: string, timeSlot: string, shiftType: Schedule['shiftType'], maxPatients: number, note: string) =>
    list.push({
      id: `SCH-${String(list.length + 1).padStart(4, '0')}`,
      doctorId: doctor.id,
      doctorName: doctor.name,
      departmentId: doctor.specialtyId,
      departmentName: doctor.specialtyName,
      date,
      timeSlot,
      shiftType,
      room: doctor.room,
      status: 'Đang mở',
      note,
      maxPatients,
      currentPatients: 0,
    });

  for (let day = 0; day < 14; day++) {
    const date = isoDay(day);
    const weekend = isWeekend(date);
    doctors.forEach((doctor, idx) => {
      const isEmergency = doctor.specialtyId === 'cap-cuu';
      // Ngày đầu tiên luôn có lịch để dùng thử ngay cả khi rơi vào cuối tuần.
      if (weekend && !isEmergency && day > 0) return;
      const morning = (day + idx) % 2 === 0;
      if (isEmergency) {
        (morning ? MORNING : AFTERNOON).forEach((slot) =>
          add(doctor, date, slot, weekend ? 'Trực cuối tuần' : 'Trực cấp cứu 24/7', 5, 'Kíp trực cấp cứu')
        );
        if (!morning) add(doctor, date, '17:00-07:00', 'Trực đêm', 8, 'Trực đêm hồi sức cấp cứu');
      } else {
        (morning ? MORNING : AFTERNOON).forEach((slot) =>
          add(doctor, date, slot, morning ? 'Ca sáng' : 'Ca chiều', 5, morning ? 'Khám theo lịch hẹn' : 'Khám và trả kết quả')
        );
      }
    });
  }
  return list;
}

type Panel = [name: string, unit: string, low: number, high: number, decimals: number];
const BLOOD: Panel[] = [
  ['Số lượng hồng cầu (RBC)', 'T/L', 3.8, 5.6, 1],
  ['Huyết sắc tố (Hemoglobin)', 'g/L', 120, 165, 0],
  ['Số lượng bạch cầu (WBC)', 'G/L', 4, 10, 1],
  ['Số lượng tiểu cầu (PLT)', 'G/L', 150, 400, 0],
];
const CHEMISTRY: Panel[] = [
  ['Đường huyết đói (Glucose)', 'mmol/L', 3.9, 6.4, 1],
  ['Cholesterol toàn phần', 'mmol/L', 2.8, 5.2, 1],
  ['Triglycerides (Mỡ máu)', 'mmol/L', 0.46, 1.88, 2],
  ['AST (Men gan GOT)', 'U/L', 5, 40, 0],
  ['ALT (Men gan GPT)', 'U/L', 5, 41, 0],
  ['Creatinine (Chức năng thận)', 'µmol/L', 62, 115, 0],
  ['Acid Uric', 'µmol/L', 150, 420, 0],
];
const IMAGING = [
  { type: 'X-quang ngực thẳng', conclusion: 'Hình ảnh tim phổi trong giới hạn bình thường.', details: 'Hai trường phổi sáng đều, bóng tim không to, góc sườn hoành hai bên nhọn.' },
  { type: 'Siêu âm ổ bụng tổng quát', conclusion: 'Chưa thấy bất thường trên siêu âm ổ bụng.', details: 'Gan không to, nhu mô đều. Túi mật thành mỏng, không sỏi. Hai thận không giãn đài bể thận.' },
  { type: 'Điện tâm đồ', conclusion: 'Nhịp xoang đều, tần số 76 lần/phút.', details: 'Trục điện tim trung gian, không thấy biến đổi ST-T.' },
];

function measure([parameter, unit, low, high, decimals]: Panel): ParameterResult {
  const roll = random();
  const status = roll < 0.12 ? 'high' : roll < 0.17 ? 'low' : 'normal';
  const span = high - low;
  const value =
    status === 'high' ? high + span * (0.05 + random() * 0.3)
    : status === 'low' ? low * (0.82 + random() * 0.12)
    : low + span * (0.15 + random() * 0.7);
  return { parameter, unit, value: value.toFixed(decimals), referenceRange: `${low} - ${high}`, status };
}

/** Phiếu xét nghiệm cho bệnh nhân người lớn đã khám xong; kết luận viết theo đúng chỉ số bất thường. */
export function sampleTestResults(count: number, completed: Booking[]): TestResult[] {
  const seen = new Set<string>();
  const visits = completed.filter((b) => {
    if (b.status !== 'Completed' || b.departmentId === 'san-phu' || seen.has(b.patientPhone)) return false;
    if (CURRENT_YEAR - Number(b.dob.slice(0, 4)) < 18) return false;
    seen.add(b.patientPhone);
    return true;
  });
  return visits.slice(0, count).map((b, i): TestResult => {
    const parameters = (i % 3 === 0 ? [...BLOOD, ...CHEMISTRY] : i % 3 === 1 ? CHEMISTRY : BLOOD).map(measure);
    const abnormal = parameters.filter((p) => p.status !== 'normal');
    const names = abnormal.map((p) => `${p.parameter} ${p.status === 'high' ? 'tăng' : 'giảm'}`).join(', ');
    return {
      patientId: `BN${8001 + i}`,
      patientName: b.patientName,
      patientPhone: b.patientPhone,
      cccd: b.cccd,
      insuranceCode: b.insuranceCode,
      dob: b.dob,
      gender: b.gender === 'Nữ' ? 'Nữ' : 'Nam',
      testDate: b.appointmentDate,
      department: b.departmentName,
      doctor: b.doctorName,
      parameters,
      imagingReport: i % 2 === 0 ? pick(IMAGING) : undefined,
      conclusion: abnormal.length ? `Ghi nhận: ${names}. Các chỉ số còn lại trong giới hạn tham chiếu.` : 'Các chỉ số đều trong giới hạn tham chiếu.',
      doctorNote: abnormal.length
        ? 'Trao đổi kết quả với bác sĩ điều trị, điều chỉnh ăn uống và xét nghiệm lại sau 1-3 tháng.'
        : 'Duy trì lối sống lành mạnh, kiểm tra định kỳ 6-12 tháng/lần.',
    };
  });
}
