/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Dữ liệu mẫu chỉ dùng để nạp vào database ở lần chạy đầu tiên.

import { DOCTORS } from '../src/data.js';
import type { Booking, PrescriptionItem, UserAccount } from '../src/types.js';
import { todayLocalIso } from '../src/utils/date.js';

const EXISTING_DEFAULT_DOCTOR_IDS = new Set(['dr-huy', 'dr-hoai', 'dr-nghia', 'dr-yen']);

const EXTRA_DOCTOR_ACCOUNTS: UserAccount[] = DOCTORS.filter(
  (d) => !EXISTING_DEFAULT_DOCTOR_IDS.has(d.id)
).map((d, idx) => ({
  id: `ACC-${String(9 + idx).padStart(3, '0')}`,
  username: d.id,
  fullName: d.name,
  role: 'Doctor',
  specialtyId: d.specialtyId,
  status: 'Active',
  password: 'Doctor@123',
}));

export const DEFAULT_ACCOUNTS: UserAccount[] = [
  { id: 'ACC-001', username: 'admin', fullName: 'Phòng CNTT - Admin', role: 'Admin', status: 'Active', password: 'Admin@1102' },
  { id: 'ACC-002', username: 'letan', fullName: 'Lễ tân Nguyễn Thị Hoa', role: 'Receptionist', status: 'Active', password: 'Letan@123' },
  { id: 'ACC-003', username: 'dr-huy', fullName: 'ThS.BS. Nguyễn Văn Huy', role: 'Doctor', specialtyId: 'ngoai-tong-hop', status: 'Active', password: 'Doctor@123' },
  { id: 'ACC-004', username: 'dr-hoai', fullName: 'BSCKI. Đỗ Thị Hoài', role: 'Doctor', specialtyId: 'kham-benh', status: 'Active', password: 'Doctor@123' },
  { id: 'ACC-005', username: 'dr-nghia', fullName: 'BSCKII. Phạm Hữu Nghĩa', role: 'Doctor', specialtyId: 'san-phu', status: 'Active', password: 'Doctor@123' },
  { id: 'ACC-006', username: 'dr-yen', fullName: 'BSCKII. Đinh Thị Yến', role: 'Doctor', specialtyId: 'nhi-khoa', status: 'Active', password: 'Doctor@123' },
  ...EXTRA_DOCTOR_ACCOUNTS,
  { id: 'ACC-007', username: '0912345678', fullName: 'Nguyễn Văn Mạnh', role: 'Patient', status: 'Active', phone: '0912345678', email: 'manhnguyen@gmail.com', password: 'Benhnhan@123' },
  { id: 'ACC-008', username: '0987654321', fullName: 'Trần Thị Thảo', role: 'Patient', status: 'Active', phone: '0987654321', email: 'thaotran@gmail.com', password: 'Benhnhan@123' },
];

export const DEFAULT_BOOKINGS: Booking[] = [
  {
    id: 'DK-020420',
    patientName: 'Nguyễn Văn Mạnh',
    patientPhone: '0912345678',
    patientEmail: 'manhnguyen@gmail.com',
    dob: '1988-10-15',
    gender: 'Nam',
    appointmentDate: todayLocalIso(),
    appointmentTime: '08:30',
    departmentId: 'noi-tong-hop',
    departmentName: 'Khoa Nội Tổng Hợp',
    doctorId: 'dr-duy',
    doctorName: 'BSCKI. Phạm Văn Duy',
    reason: 'Ấn ngực tức nhói, muốn kiểm tra men gan mỡ máu định kỳ',
    status: 'Completed',
    insuranceCode: 'GD4311542135678',
    queueNumber: 'N-01',
    createdAt: new Date().toLocaleDateString('vi-VN'),
    paymentStatus: 'Paid',
    paymentMethod: 'Chuyển khoản',
    paymentAmount: 120000,
    examinationResult: {
      symptoms: 'Ngực tức nhói nhẹ vùng mỏm tim, ăn uống khó tiêu, người mệt mỏi',
      diagnosis: 'Rối loạn chuyển hóa mỡ máu tăng nhẹ, men gan tăng độ 1, lo dạ dày nhẹ',
      doctorNote: 'Tránh bia rượu nước ngọt, sáng tập thể dục 30p, uống nhiều nước ấm. Tái khám sau 3 tháng.',
      medicines: [
        { medicineId: 'KB008', name: 'Omeprazole 20mg', quantity: 15, dosage: 'Sáng uống 1 viên trước ăn 30p', instruction: 'Uống trước ăn sáng 30 phút' }
      ] as PrescriptionItem[]
    }
  },
  {
    id: 'DK-020425',
    patientName: 'Trần Thị Thảo',
    patientPhone: '0987654321',
    patientEmail: 'thaotran@gmail.com',
    dob: '1995-04-20',
    gender: 'Nữ',
    appointmentDate: todayLocalIso(),
    appointmentTime: '09:30',
    departmentId: 'san-phu',
    departmentName: 'Khoa Phụ Sản',
    doctorId: 'dr-nghia',
    doctorName: 'BSCKII. Phạm Hữu Nghĩa',
    reason: 'Khám thai hành trình tháng thứ 5 định kỳ',
    status: 'Checked-In',
    insuranceCode: 'TE1112456213548',
    queueNumber: 'S-03',
    createdAt: new Date().toLocaleDateString('vi-VN'),
    paymentStatus: 'Paid',
    paymentMethod: 'Tiền mặt',
    paymentAmount: 150000,
  },
  {
    id: 'DK-020430',
    patientName: 'Lê Hoàng Minh',
    patientPhone: '0945623789',
    patientEmail: 'minhhoang@gmail.com',
    dob: '2019-12-05',
    gender: 'Nam',
    appointmentDate: todayLocalIso(),
    appointmentTime: '10:30',
    departmentId: 'nhi-khoa',
    departmentName: 'Khoa Nhi',
    doctorId: 'dr-yen',
    doctorName: 'BSCKII. Đinh Thị Yến',
    reason: 'Trẻ sốt cao ban đêm, ho khò khè kéo dài',
    status: 'Confirmed',
    queueNumber: 'NH-05',
    createdAt: new Date().toLocaleDateString('vi-VN'),
    paymentStatus: 'Unpaid',
  }
];
