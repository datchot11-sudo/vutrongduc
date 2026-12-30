import type { Department, Doctor, HospitalContact, Schedule } from '../src/types.js';

/**
 * Trợ lý cơ bản: trả lời theo từ khóa và dữ liệu trong database.
 * Dùng khi chưa có GEMINI_API_KEY hoặc khi dịch vụ Gemini không phản hồi.
 */

interface Context {
  departments: Department[];
  doctors: Doctor[];
  slots: Schedule[];
  contact: HospitalContact;
}

/** Khớp nguyên từ tiếng Việt: "ho" không khớp với "cho" hay "khoa". */
function words(pattern: string): RegExp {
  return new RegExp(` (${pattern}) `);
}

/** Chữ thường, bỏ dấu câu, thêm khoảng trắng hai đầu để khớp nguyên từ. */
const normalize = (value: string) =>
  ` ${value.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()} `;

const EMERGENCY = words(
  'khó thở|không thở|đau thắt ngực|đau ngực dữ dội|co giật|bất tỉnh|ngất|hôn mê|nôn ra máu|ho ra máu|chảy máu nhiều|ngộ độc|yếu liệt|bị liệt|liệt nửa người|méo miệng|nói ngọng|tai nạn'
);

const SYMPTOMS: [RegExp, string][] = [
  [words('bé|trẻ|con tôi|con em|cháu'), 'nhi-khoa'],
  [words('thai|bầu|kinh nguyệt|phụ khoa|sinh con|khí hư'), 'san-phu'],
  [words('răng|nướu|lợi|hàm|miệng'), 'rang-ham-mat'],
  [words('mắt|thị lực|nhìn mờ|cận thị'), 'khoa-mat'],
  [words('họng|tai|mũi|xoang|amidan|khàn tiếng'), 'tai-mui-hong'],
  [words('ngực|tim|huyết áp|hồi hộp|phổi|hen|ho'), 'noi-tim-mach-ho-hap'],
  [words('gãy|chấn thương|vết thương|thoát vị|ruột thừa|sỏi|xương|khớp'), 'ngoai-tong-hop'],
  [words('bụng|dạ dày|tiêu chảy|táo bón|gan|tiểu đường|nôn|mệt'), 'noi-tong-hop'],
  [words('sốt|ho|cảm|đau|chóng mặt|ngứa|sưng'), 'kham-benh'],
];

const viDate = (iso: string) => iso.split('-').reverse().join('/');

export function basicAnswer(message: string, { departments, doctors, slots, contact }: Context) {
  const q = normalize(message);
  const answer = {
    mode: 'basic' as const,
    intent: 'hospital_info',
    reply: '',
    possibleConditions: [] as string[],
    urgency: 'routine',
    recommendedDepartmentId: '',
    recommendedDoctorId: '',
    suggestedPage: '',
    careAdvice: [] as string[],
    followUpSuggestions: ['Hôm nay còn lịch khám trống nào?', 'Khám BHYT cần mang giấy tờ gì?', 'Địa chỉ bệnh viện ở đâu?'],
    disclaimer: '',
  };
  const slotLines = (list: Schedule[]) =>
    list.slice(0, 4).map(
      (s) => `${viDate(s.date)} · ${s.timeSlot} · ${s.doctorName} (${s.departmentName || 'Khoa Khám Bệnh'}), còn ${s.maxPatients - s.currentPatients} lượt`
    );

  if (EMERGENCY.test(q)) {
    return {
      ...answer,
      intent: 'emergency',
      urgency: 'emergency',
      reply: `Đây có thể là dấu hiệu nguy hiểm. Hãy gọi ngay Cấp cứu 24/7: ${contact.emergency} hoặc đến thẳng Khoa Cấp Cứu.`,
      recommendedDepartmentId: departments.some((d) => d.id === 'cap-cuu') ? 'cap-cuu' : '',
      careAdvice: ['Không tự lái xe, nhờ người thân đưa đi hoặc gọi xe cấp cứu.', `Địa chỉ: ${contact.address}`],
      disclaimer: 'Thông tin chỉ để tham khảo, không thay thế chẩn đoán của bác sĩ.',
    };
  }

  const dept = departments.find((d) => q.includes(normalize(d.name.replace(/^khoa\s+/i, ''))));
  const doctor = doctors.find((d) => q.includes(normalize(d.name.replace(/^.*\.\s*/, ''))));

  if (words('lịch|ca trống|còn trống|giờ khám|hôm nay|ngày mai').test(q) && !words('đặt lịch (thế nào|như|ra sao)|cách đặt').test(q)) {
    const matched = slots.filter(
      (s) => (!doctor || s.doctorId === doctor.id) && (!dept || s.departmentId === dept.id)
    );
    return {
      ...answer,
      intent: 'schedule',
      reply: matched.length
        ? `Hiện còn ${matched.length} ca khám đang mở${dept ? ` tại ${dept.name}` : ''}${doctor ? ` của ${doctor.name}` : ''}. Các ca gần nhất:`
        : 'Hiện chưa có ca khám trống phù hợp. Quý khách có thể chọn ngày khác trong mục Đặt lịch khám.',
      careAdvice: slotLines(matched),
      recommendedDoctorId: doctor?.id || '',
      recommendedDepartmentId: dept?.id || '',
      suggestedPage: 'dat-lich',
    };
  }
  if (words('bhyt|bảo hiểm|giấy tờ|thủ tục|viện phí|giá|bao nhiêu tiền|chi phí|đặt lịch').test(q)) {
    return {
      ...answer,
      intent: 'booking_lookup',
      reply:
        'Đặt lịch trên web là miễn phí; phí khám dịch vụ tham khảo là 120.000 đ/lượt. Khám BHYT cần mang thẻ BHYT (hoặc ứng dụng VssID) và CCCD gắn chíp.',
      careAdvice: ['Thanh toán tại viện bằng tiền mặt hoặc quét mã QR.', 'Vào mục Đặt lịch khám, chọn khoa, bác sĩ và khung giờ.'],
      suggestedPage: 'dat-lich',
    };
  }
  if (words('kết quả|tra cứu|bệnh án|xét nghiệm').test(q)) {
    return {
      ...answer,
      intent: 'booking_lookup',
      reply: 'Quý khách vào mục Tra cứu kết quả rồi nhập mã phiếu khám, số điện thoại, CCCD hoặc mã BHYT.',
      suggestedPage: 'tra-cuu',
    };
  }
  if (words('địa chỉ|ở đâu|hotline|số điện thoại|tổng đài|liên hệ|email|mấy giờ|giờ làm việc').test(q)) {
    return {
      ...answer,
      reply: `Bệnh viện ở ${contact.address}. Tổng đài: ${contact.hotline}, cấp cứu 24/7: ${contact.emergency}.`,
      careAdvice: ['Khám hành chính từ thứ 2 đến thứ 6: 07:00–11:30 và 13:30–17:00.', `Email: ${contact.email}`],
    };
  }

  const symptomDeptId = SYMPTOMS.find(([pattern, id]) => pattern.test(q) && departments.some((d) => d.id === id))?.[1];
  const target = dept || departments.find((d) => d.id === (doctor?.specialtyId || symptomDeptId));
  if (target) {
    const isSymptom = !dept && !doctor;
    const team = doctor ? [doctor] : doctors.filter((d) => d.specialtyId === target.id);
    const next = slots.filter((s) => s.departmentId === target.id);
    return {
      ...answer,
      intent: isSymptom ? 'symptom' : 'doctor_dept',
      reply: isSymptom
        ? `Với triệu chứng này, Quý khách nên khám tại ${target.name}.`
        : doctor
          ? `${doctor.name} (${doctor.title}) khám tại ${target.name}, ${doctor.room || 'phòng theo phân công'}. Tình trạng: ${doctor.workStatus || 'Đang làm việc'}.`
          : `${target.name}: ${target.description}`,
      recommendedDepartmentId: target.id,
      recommendedDoctorId: doctor?.id || '',
      careAdvice: [
        ...(doctor ? [] : team.slice(0, 3).map((d) => `${d.name} · ${d.room || 'Phòng theo phân công'}`)),
        ...slotLines(next).slice(0, 2),
      ],
      disclaimer: isSymptom ? 'Thông tin chỉ để tham khảo, không thay thế chẩn đoán của bác sĩ. Nếu triệu chứng nặng lên, hãy đến viện ngay.' : '',
    };
  }

  return {
    ...answer,
    reply: `Tôi chưa hiểu rõ câu hỏi. Quý khách có thể mô tả triệu chứng, hỏi lịch khám, bác sĩ, thủ tục BHYT, hoặc gọi tổng đài ${contact.hotline}.`,
  };
}
