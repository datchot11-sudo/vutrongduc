import { Department, Doctor, TestResult, NewsArticle } from './types.js';

export const DEPARTMENTS: Department[] = [
  {
    id: 'kham-benh',
    name: 'Khoa Khám Bệnh',
    icon: 'Stethoscope',
    description: 'Nơi tiếp nhận, phân loại và tổ chức khám bệnh toàn diện cho nhân dân có bảo hiểm y tế và dịch vụ tự nguyện.',
    highlights: [
      'Phòng khám chuyên khoa: Tầng 2 – Khu nhà G',
      'Phát số và phân luồng khám tự động thông minh',
      'Đội ngũ BSCKI ưu tú phục vụ mọi ngày trong tuần',
      'Thủ tục thanh toán BHYT nhanh gọn'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&q=80&w=800',
    rooms: ['Phòng khám 201 – Tầng 2 nhà G', 'Phòng khám 202 – Tầng 2 nhà G', 'Phòng khám 203 – Tầng 2 nhà G', 'Tầng 2 – Khu nhà G'],
  },
  {
    id: 'cap-cuu',
    name: 'Khoa Cấp Cứu Hồi Sức Tích Cực Chống Độc',
    icon: 'Activity',
    description: 'Hoạt động liên tục 24/7, sẵn sàng ứng phó trong mọi tình huống tai nạn, ngộ độc, suy hô hấp cấp.',
    highlights: [
      'Phòng cấp cứu: Tầng 1 – khu nhà C; Tầng 1 – khu nhà B',
      'Đội ngũ trực chiến phản ứng nhanh liên tục 24/24',
      'Trang bị máy thở cao tần và monitor đa thông số',
      'Khu phân luồng cấp cứu thảm họa hiện đại'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&q=80&w=800',
    rooms: ['Phòng Cấp cứu 1 – Tầng 1 nhà C', 'Phòng Cấp cứu 2 – Tầng 1 nhà B', 'Tầng 1 – khu nhà C', 'Tầng 1 – khu nhà B'],
  },
  {
    id: 'san-phu',
    name: 'Khoa Phụ Sản',
    icon: 'Baby',
    description: 'Theo dõi thai kỳ trọn gói, tầm soát trước sinh, sinh thường và sinh mổ, điều trị các bệnh phụ khoa.',
    highlights: [
      'Phòng khám - Phòng sinh: Tầng 3,4 - Khu nhà G',
      'Gây tê ngoài màng cứng giảm đau khi sinh',
      'Hệ thống phòng nội trú gia đình tiện nghi',
      'Siêu âm và sàng lọc dị tật thai nhi trước sinh'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1584824486509-112e4181ff6b?auto=format&fit=crop&q=80&w=800',
    rooms: ['Phòng khám Sản 301 – Tầng 3 nhà G', 'Phòng khám Phụ khoa 302 – Tầng 3 nhà G', 'Tầng 3,4 - Khu nhà G'],
  },
  {
    id: 'nhi-khoa',
    name: 'Khoa Nhi',
    icon: 'Smile',
    description: 'Khám và điều trị bệnh hô hấp, tiêu hóa, dị ứng, tư vấn dinh dưỡng cho trẻ từ sơ sinh đến 15 tuổi.',
    highlights: [
      'Phòng khám chuyên nhi: Tầng 2, 3 – Khu nhà B',
      'Không gian vui chơi giảm lo âu cho bé trước khi khám',
      'Tư vấn và theo dõi lịch tiêm chủng',
      'Chương trình phục hồi thể trạng suy dinh dưỡng'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1581594693702-fbdc51b2763b?auto=format&fit=crop&q=80&w=800',
    rooms: ['Phòng khám Nhi 201 – Tầng 2 nhà B', 'Phòng khám Nhi 301 – Tầng 3 nhà B', 'Tầng 2, 3 – Khu nhà B'],
  },
  {
    id: 'rang-ham-mat',
    name: 'Khoa Răng Hàm Mặt',
    icon: 'Sparkles',
    description: 'Nha khoa tổng quát, chữa răng, phục hình răng, chỉnh nha và phẫu thuật hàm mặt.',
    highlights: [
      'Phòng khám chuyên khoa: Tầng 2 – khu nhà B',
      'Chỉnh nha cho răng mọc lệch, khớp cắn sai',
      'Ghế nha khoa và dụng cụ được vô khuẩn từng ca',
      'Bảo tồn răng thật tối đa theo phác đồ hiện đại'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1587351021355-a479a299d2f9?auto=format&fit=crop&q=80&w=800',
    rooms: ['Phòng khám RHM 205 – Tầng 2 nhà B', 'Phòng Thủ thuật RHM – Tầng 2 nhà B', 'Tầng 2 – khu nhà B'],
  },
  {
    id: 'noi-tim-mach-ho-hap',
    name: 'Khoa Nội Tim Mạch – Hô Hấp',
    icon: 'Heart',
    description: 'Khám và điều trị tăng huyết áp, bệnh mạch vành, rối loạn nhịp tim, hen phế quản và COPD.',
    highlights: [
      'Khu phòng khám: Khu nhà D',
      'Quản lý tăng huyết áp cho người cao tuổi',
      'Máy chụp động mạch xóa nền và máy siêu âm tim màu',
      'Phác đồ chống đông và dự phòng xơ vữa tối ưu'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&q=80&w=800',
    rooms: ['Phòng khám Tim mạch 101 – Khu nhà D', 'Phòng khám Hô hấp 102 – Khu nhà D', 'Khu nhà D'],
  },
  {
    id: 'tai-mui-hong',
    name: 'Khoa Tai – Mũi – Họng',
    icon: 'Scan',
    description: 'Nội soi chẩn đoán và điều trị viêm xoang, viêm tai giữa, bệnh họng và thanh quản.',
    highlights: [
      'Khu phòng khám: Khu nhà E',
      'Nội soi camera độ phân giải cao không gây khó thở',
      'Điều trị xông khí mũi họng bổ trợ tự nhiên',
      'Hút rửa xoang không phẫu thuật'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1581594693702-fbdc51b2763b?auto=format&fit=crop&q=80&w=800',
    rooms: ['Phòng khám TMH 101 – Khu nhà E', 'Phòng Nội soi TMH – Khu nhà E', 'Khu nhà E'],
  },
  {
    id: 'noi-tong-hop',
    name: 'Khoa Nội Tổng Hợp',
    icon: 'Stethoscope',
    description: 'Điều trị nội trú và ngoại trú đái tháo đường, bệnh khớp mạn tính, dạ dày, gan mật.',
    highlights: [
      'Phòng nội trú ấm áp: Tầng 4 – Khu nhà C',
      'Tư vấn dinh dưỡng theo từng bệnh lý',
      'Theo dõi và kiểm soát đường huyết lâu dài',
      'Sử dụng kháng sinh hợp lý'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&q=80&w=800',
    rooms: ['Phòng khám Nội 401 – Tầng 4 nhà C', 'Phòng khám Nội 402 – Tầng 4 nhà C', 'Tầng 4 – Khu nhà C'],
  },
  {
    id: 'ngoai-tong-hop',
    name: 'Khoa Ngoại Tổng Hợp',
    icon: 'Scissors',
    description: 'Phẫu thuật nội soi ổ bụng, sỏi mật, sỏi tiết niệu; điều trị gãy xương và chấn thương.',
    highlights: [
      'Cụm phòng mổ vô khuẩn: Tầng 3 – Khu nhà C',
      'Phẫu thuật ít xâm lấn đau sau mổ tối thiểu',
      'Phục hồi chức năng sau mổ chủ động',
      'Kiểm soát đau an toàn sau mổ'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1579684389782-64d84b5e902a?auto=format&fit=crop&q=80&w=800',
    rooms: ['Phòng khám Ngoại 301 – Tầng 3 nhà C', 'Phòng Tiểu phẫu – Tầng 3 nhà C', 'Tầng 3 – Khu nhà C'],
  },
  {
    id: 'xet-nghiem',
    name: 'Khoa Xét Nghiệm',
    icon: 'Activity',
    description: 'Xét nghiệm huyết học, sinh hóa, nước tiểu và vi sinh phục vụ chẩn đoán.',
    highlights: [
      'Cơ sở xét nghiệm: Tầng 1 - Khu nhà G',
      'Mẫu xét nghiệm được bảo quản lạnh đúng quy trình',
      'Trả kết quả thường quy sau 45-60 phút',
      'Tra cứu kết quả qua mã QR Code tiện lợi bảo mật'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&q=80&w=800',
    rooms: ['Phòng Lấy mẫu XN – Tầng 1 nhà G', 'Phòng Sinh hóa – Tầng 1 nhà G', 'Tầng 1 - Khu nhà G'],
  },
  {
    id: 'khoa-mat',
    name: 'Khoa Mắt',
    icon: 'Scan',
    description: 'Phẫu thuật Phaco điều trị đục thủy tinh thể, đo khúc xạ và khám mắt học đường.',
    highlights: [
      'Phòng khám mắt: Tầng 3 – Khu nhà B',
      'Đo thị lực và khúc xạ bằng máy điện tử',
      'Tư vấn và cắt kính thuốc',
      'Phẫu thuật đục thủy tinh thể cho người cao tuổi'
    ],
    imageUrl: 'https://images.unsplash.com/photo-1587351021355-a479a299d2f9?auto=format&fit=crop&q=80&w=800',
    rooms: ['Phòng khám Mắt 301 – Tầng 3 nhà B', 'Phòng Đo khúc xạ – Tầng 3 nhà B', 'Tầng 3 – Khu nhà B'],
  }
];

export const DOCTORS: Doctor[] = [
  // Khoa Khám Bệnh
  {
    id: 'dr-hoai',
    name: 'BSCKI. Đỗ Thị Hoài',
    title: 'Thầy thuốc ưu tú',
    specialtyId: 'kham-benh',
    specialtyName: 'Khoa Khám Bệnh',
    imageUrl: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=400',
    experience: 'Hơn 22 năm kinh nghiệm khám và phân loại bệnh tại Khoa Khám Bệnh.',
    rating: 4.9,
    room: 'Tầng 2 – Khu nhà G'
  },
  {
    id: 'dr-que',
    name: 'BSCKI. Phạm Thị Quế',
    title: 'Bác sĩ chuyên khoa I',
    specialtyId: 'kham-benh',
    specialtyName: 'Khoa Khám Bệnh',
    imageUrl: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=405',
    experience: '18 năm khám và điều trị nội khoa ngoại trú.',
    rating: 4.8,
    room: 'Tầng 2 – Khu nhà G'
  },
  {
    id: 'dr-thuan',
    name: 'BSCKI. Trần Thị Thuần',
    title: 'Bác sĩ chuyên khoa I',
    specialtyId: 'kham-benh',
    specialtyName: 'Khoa Khám Bệnh',
    imageUrl: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=400',
    experience: '16 năm điều trị dị ứng và bệnh miễn dịch.',
    rating: 4.9,
    room: 'Tầng 2 – Khu nhà G'
  },
  {
    id: 'dr-luan',
    name: 'BSCKI. Bùi Thị Luận',
    title: 'Bác sĩ chuyên khoa I',
    specialtyId: 'kham-benh',
    specialtyName: 'Khoa Khám Bệnh',
    imageUrl: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&q=80&w=400',
    experience: '20 năm khám nội tổng quát, tư vấn phòng ngừa tai biến.',
    rating: 5,
    room: 'Tầng 2 – Khu nhà G'
  },
  {
    id: 'dr-hai',
    name: 'BSCKI. Bùi Văn Hải',
    title: 'Bác sĩ chuyên khoa I',
    specialtyId: 'kham-benh',
    specialtyName: 'Khoa Khám Bệnh',
    imageUrl: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=405',
    experience: '15 năm nhiệt huyết chăm sóc sức khỏe cộng đồng Thủy Nguyên.',
    rating: 4.7,
    room: 'Tầng 2 – Khu nhà G'
  },
  // Khoa Cấp Cứu
  {
    id: 'dr-thanh',
    name: 'BSCKI. Chu Hồng Thanh',
    title: 'Phó Trưởng khoa - Phụ trách cấp cứu',
    specialtyId: 'cap-cuu',
    specialtyName: 'Khoa Cấp Cứu Hồi Sức Tích Cực Chống Độc',
    imageUrl: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=400',
    experience: 'Hơn 25 năm làm việc trong lĩnh vực cấp cứu, hồi sức tích cực.',
    rating: 5,
    room: 'Tầng 1 – khu nhà C'
  },
  {
    id: 'dr-lam',
    name: 'BSCKI. Vũ Văn Lâm',
    title: 'Bác sĩ chuyên khoa I',
    specialtyId: 'cap-cuu',
    specialtyName: 'Khoa Cấp Cứu Hồi Sức Tích Cực Chống Độc',
    imageUrl: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=405',
    experience: '12 năm cấp cứu và điều trị ngộ độc, phản vệ.',
    rating: 4.8,
    room: 'Tầng 1 – khu nhà B'
  },
  // Khoa Sản
  {
    id: 'dr-nghia',
    name: 'BSCKII. Phạm Hữu Nghĩa',
    title: 'Trưởng khoa Sản Phụ',
    specialtyId: 'san-phu',
    specialtyName: 'Khoa Phụ Sản',
    imageUrl: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=400',
    experience: '24 năm theo dõi và xử trí thai kỳ nguy cơ cao.',
    rating: 4.9,
    room: 'Tầng 3,4 - Khu nhà G'
  },
  {
    id: 'dr-thuy-san',
    name: 'BSCKI. Phạm Thanh Thủy',
    title: 'Bác sĩ chuyên khoa I',
    specialtyId: 'san-phu',
    specialtyName: 'Khoa Phụ Sản',
    imageUrl: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=400',
    experience: '17 năm siêu âm và sàng lọc dị tật thai nhi.',
    rating: 4.8,
    room: 'Tầng 3,4 - Khu nhà G'
  },
  {
    id: 'dr-bich-thuy',
    name: 'BSCKI. Hà Thị Bích Thủy',
    title: 'Bác sĩ chuyên khoa I',
    specialtyId: 'san-phu',
    specialtyName: 'Khoa Phụ Sản',
    imageUrl: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=400',
    experience: '14 năm khám và điều trị bệnh phụ khoa.',
    rating: 4.8,
    room: 'Tầng 3,4 - Khu nhà G'
  },
  // Khoa Nhi
  {
    id: 'dr-yen',
    name: 'BSCKII. Đinh Thị Yến',
    title: 'Trưởng khoa Nhi',
    specialtyId: 'nhi-khoa',
    specialtyName: 'Khoa Nhi',
    imageUrl: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=400',
    experience: '26 năm điều trị nhi khoa, chuyên sâu viêm phổi ở trẻ.',
    rating: 5,
    room: 'Tầng 2, 3 – Khu nhà B'
  },
  {
    id: 'dr-hong-nhi',
    name: 'BSCKI. Nguyễn Thị Hồng',
    title: 'Bác sĩ chuyên khoa I',
    specialtyId: 'nhi-khoa',
    specialtyName: 'Khoa Nhi',
    imageUrl: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=400',
    experience: '15 năm khám và điều trị nhi khoa tổng quát.',
    rating: 4.9,
    room: 'Tầng 2, 3 – Khu nhà B'
  },
  {
    id: 'dr-vinh',
    name: 'BSCKI. Hoàng Thị Hồng Vĩnh',
    title: 'Bác sĩ chuyên khoa I',
    specialtyId: 'nhi-khoa',
    specialtyName: 'Khoa Nhi',
    imageUrl: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&q=80&w=400',
    experience: '11 năm điều trị dị ứng và chăm sóc trẻ sơ sinh.',
    rating: 4.8,
    room: 'Tầng 2, 3 – Khu nhà B'
  },
  // Khoa Răng Hàm Mặt
  {
    id: 'dr-lieu',
    name: 'PGS.TS.BS. Nguyễn Văn Liệu',
    title: 'Phó Giáo Sư - Cố vấn hàm mặt',
    specialtyId: 'rang-ham-mat',
    specialtyName: 'Khoa Răng Hàm Mặt',
    imageUrl: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=400',
    experience: 'Hơn 30 năm nghiên cứu giảng dạy, can thiệp phẫu thuật hàm mặt phức tạp.',
    rating: 5,
    room: 'Tầng 2 – khu nhà B'
  },
  {
    id: 'dr-huong-rhm',
    name: 'BSCKI. Vũ Thị Hương',
    title: 'Bác sĩ chuyên khoa I',
    specialtyId: 'rang-ham-mat',
    specialtyName: 'Khoa Răng Hàm Mặt',
    imageUrl: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=400',
    experience: '13 năm chỉnh nha và nha khoa thẩm mỹ.',
    rating: 4.8,
    room: 'Tầng 2 – khu nhà B'
  },
  // Khoa Nội Tim Mạch - Hô Hấp
  {
    id: 'dr-khanh',
    name: 'BSCKI. Lê Văn Khánh',
    title: 'Trưởng khoa tim mạch',
    specialtyId: 'noi-tim-mach-ho-hap',
    specialtyName: 'Khoa Nội Tim Mạch – Hô Hấp',
    imageUrl: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=405',
    experience: '22 năm khám và điều trị bệnh tim mạch.',
    rating: 4.9,
    room: 'Khu nhà D'
  },
  {
    id: 'dr-huyen',
    name: 'BSCKI. Hoàng Thị Huyền',
    title: 'Bác sĩ chuyên khoa I',
    specialtyId: 'noi-tim-mach-ho-hap',
    specialtyName: 'Khoa Nội Tim Mạch – Hô Hấp',
    imageUrl: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=400',
    experience: '14 năm điều trị hen phế quản và COPD.',
    rating: 4.8,
    room: 'Khu nhà D'
  },
  // Khoa Tai Mũi Họng
  {
    id: 'dr-hien',
    name: 'BSCKI. Bùi Thị Hiền',
    title: 'Trưởng khoa tai mũi họng',
    specialtyId: 'tai-mui-hong',
    specialtyName: 'Khoa Tai – Mũi – Họng',
    imageUrl: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=400',
    experience: '20 năm nội soi và điều trị bệnh tai mũi họng.',
    rating: 4.9,
    room: 'Khu nhà E'
  },
  {
    id: 'dr-huan',
    name: 'BSCKI. Nguyễn Văn Huấn',
    title: 'Bác sĩ chuyên khoa I',
    specialtyId: 'tai-mui-hong',
    specialtyName: 'Khoa Tai – Mũi – Họng',
    imageUrl: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=400',
    experience: '16 năm điều trị viêm xoang, lệch vách ngăn mũi.',
    rating: 4.8,
    room: 'Khu nhà E'
  },
  {
    id: 'dr-xuong',
    name: 'BSCC. Ngô Đức Xương',
    title: 'Bác sĩ Cao cấp',
    specialtyId: 'tai-mui-hong',
    specialtyName: 'Khoa Tai – Mũi – Họng',
    imageUrl: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=405',
    experience: 'Hơn 28 năm điều trị bệnh họng và thanh quản.',
    rating: 5,
    room: 'Khu nhà E'
  },
  // Khoa Nội Tổng Hợp
  {
    id: 'dr-duy',
    name: 'BSCKI. Phạm Văn Duy',
    title: 'Bác sĩ chuyên khoa I',
    specialtyId: 'noi-tong-hop',
    specialtyName: 'Khoa Nội Tổng Hợp',
    imageUrl: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=400',
    experience: '18 năm điều trị bệnh gan mật và dạ dày mạn tính.',
    rating: 4.8,
    room: 'Tầng 4 – Khu nhà C'
  },
  {
    id: 'dr-hang',
    name: 'BSCKI. Đỗ Thị Hằng',
    title: 'Bác sĩ chuyên khoa I',
    specialtyId: 'noi-tong-hop',
    specialtyName: 'Khoa Nội Tổng Hợp',
    imageUrl: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=400',
    experience: '14 năm điều trị đái tháo đường và bệnh khớp.',
    rating: 4.9,
    room: 'Tầng 4 – Khu nhà C'
  },
  // Khoa Ngoại Tổng Hợp
  {
    id: 'dr-huy',
    name: 'ThS.BS. Nguyễn Văn Huy',
    title: 'Trưởng khoa Ngoại',
    specialtyId: 'ngoai-tong-hop',
    specialtyName: 'Khoa Ngoại Tổng Hợp',
    imageUrl: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=400',
    experience: '19 năm phẫu thuật nội soi ổ bụng, ruột thừa.',
    rating: 4.9,
    room: 'Tầng 3 – Khu nhà C'
  },
  {
    id: 'dr-diep',
    name: 'BSCKII. Đào Văn Điệp',
    title: 'Bác sĩ chuyên khoa II',
    specialtyId: 'ngoai-tong-hop',
    specialtyName: 'Khoa Ngoại Tổng Hợp',
    imageUrl: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=405',
    experience: '25 năm kinh nghiệm phẫu thuật chấn thương chỉnh hình.',
    rating: 5,
    room: 'Tầng 3 – Khu nhà C'
  },
  {
    id: 'dr-tuat',
    name: 'BSCKI. Nguyễn Văn Tuất',
    title: 'Bác sĩ chuyên khoa I',
    specialtyId: 'ngoai-tong-hop',
    specialtyName: 'Khoa Ngoại Tổng Hợp',
    imageUrl: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&q=80&w=400',
    experience: '15 năm điều trị bệnh tiết niệu và tán sỏi.',
    rating: 4.8,
    room: 'Tầng 3 – Khu nhà C'
  },
  // Khoa Xét Nghiệm
  {
    id: 'dr-tuong',
    name: 'BSCKI. Nguyễn Thị Tưởng',
    title: 'Phó Trưởng khoa',
    specialtyId: 'xet-nghiem',
    specialtyName: 'Khoa Xét Nghiệm',
    imageUrl: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=400',
    experience: '22 năm xét nghiệm huyết học và sinh hóa.',
    rating: 4.9,
    room: 'Tầng 1 - Khu nhà G'
  },
  // Khoa Mắt
  {
    id: 'dr-duoc',
    name: 'ThS.BS. Nguyễn Văn Được',
    title: 'Trưởng khoa Mắt',
    specialtyId: 'khoa-mat',
    specialtyName: 'Khoa Mắt',
    imageUrl: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=400',
    experience: '18 năm phẫu thuật Phaco điều trị đục thủy tinh thể.',
    rating: 4.9,
    room: 'Tầng 3 – Khu nhà B'
  },
  {
    id: 'dr-mo',
    name: 'BSCKI. Nguyễn Thị Mơ',
    title: 'Bác sĩ chuyên khoa I',
    specialtyId: 'khoa-mat',
    specialtyName: 'Khoa Mắt',
    imageUrl: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=400',
    experience: '12 năm khám khúc xạ và mắt học đường.',
    rating: 4.8,
    room: 'Tầng 3 – Khu nhà B'
  },
  {
    id: 'dr-hong-mat',
    name: 'BSCKI. Nguyễn Thị Hồng',
    title: 'Bác sĩ chuyên khoa I',
    specialtyId: 'khoa-mat',
    specialtyName: 'Khoa Mắt',
    imageUrl: 'https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=400',
    experience: '15 năm điều trị bệnh mắt và chăm sóc sau mổ.',
    rating: 4.8,
    room: 'Tầng 3 – Khu nhà B'
  }
];

export const TEST_RESULTS: TestResult[] = [
  {
    patientId: 'BN2026',
    patientName: 'Nguyễn Văn Mạnh',
    patientPhone: '0912345678',
    cccd: '031088012345',
    insuranceCode: 'GD4797912345678',
    dob: '1988-10-15',
    gender: 'Nam',
    testDate: '2026-06-05',
    department: 'Khoa Khám Bệnh - Phòng khám Nội G',
    doctor: 'BSCKI. Đỗ Thị Hoài',
    parameters: [
      { parameter: 'Đường huyết đói (Glucose)', value: '5.2', unit: 'mmol/L', referenceRange: '3.9 - 6.4', status: 'normal' },
      { parameter: 'Cholesterol Toàn Phần', value: '4.8', unit: 'mmol/L', referenceRange: '2.8 - 5.2', status: 'normal' },
      { parameter: 'Triglycerides (Mỡ máu)', value: '2.4', unit: 'mmol/L', referenceRange: '0.46 - 1.88', status: 'high' },
      { parameter: 'AST (Men gan GOT)', value: '32', unit: 'U/L', referenceRange: '< 40', status: 'normal' },
      { parameter: 'ALT (Men gan GPT)', value: '45', unit: 'U/L', referenceRange: '< 41', status: 'high' },
      { parameter: 'Creatinine (Chức năng thận)', value: '78', unit: 'µmol/L', referenceRange: '62 - 115', status: 'normal' },
    ],
    imagingReport: {
      type: 'Siêu âm ổ bụng tổng quát',
      conclusion: 'Gan nhiễm mỡ độ 1. Thận tiết niệu bình thường.',
      details: 'Kích thước gan trong giới hạn bình thường, nhu mô tăng âm lan tỏa nhẹ đặc trưng của gan nhiễm mỡ. Hệ thống đường mật không giãn, không sỏi. Tụy cố định, lách bình thường.',
      imageUrl: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&q=80&w=300'
    },
    conclusion: 'Xét nghiệm máu cho thấy tình trạng mỡ máu (Triglyceride) và men gan ALT tăng nhẹ so với mức chuẩn. Siêu âm ổ bụng ghi nhận gan nhiễm mỡ độ 1.',
    doctorNote: 'Nên hạn chế sử dụng bia rượu, nước ngọt và thức ăn nhanh chiên xào nhiều mỡ. Tăng cường vận động thể dục thể thao tối thiểu 30 phút mỗi ngày. Tái khám kiểm tra sau 3 tháng.'
  },
  {
    patientId: 'BN7890',
    patientName: 'Trần Thị Thảo',
    patientPhone: '0987654321',
    cccd: '031095054321',
    insuranceCode: 'DN4797987654321',
    dob: '1995-04-20',
    gender: 'Nữ',
    testDate: '2026-06-04',
    department: 'Khoa Ngoại Tổng Hợp - Phòng khám Ngoại C',
    doctor: 'ThS.BS. Nguyễn Văn Huy',
    parameters: [
      { parameter: 'Số lượng hồng cầu (RBC)', value: '4.2', unit: 'T/L', referenceRange: '3.8 - 5.0', status: 'normal' },
      { parameter: 'Huyết sắc tố (Hemoglobin)', value: '118', unit: 'g/L', referenceRange: '120 - 150', status: 'low' },
      { parameter: 'Số lượng bạch cầu (WBC)', value: '6.9', unit: 'G/L', referenceRange: '4.0 - 10.0', status: 'normal' },
      { parameter: 'Số lượng tiểu cầu (PLT)', value: '254', unit: 'G/L', referenceRange: '150 - 400', status: 'normal' }
    ],
    imagingReport: {
      type: 'X-Quang Thẳng Ngực',
      conclusion: 'Hình ảnh bóng tim và phế trường hai phổi bình thường, không tổn thương nhu mô cấp.',
      details: 'Không thấy vôi hóa bất thường màng phổi, lồng ngực cân đối. Vòm hoành hai bên sắc nét.',
    },
    conclusion: 'Chỉ số hồng cầu trung bình, huyết sắc tố hơi thấp nhẹ tương đương thiếu máu nhẹ thoáng qua (có thể do chu kỳ sinh lý hoặc dinh dưỡng bổ trợ). Chụp X-Quang ngực cho kết quả phổi tim khỏe mạnh.',
    doctorNote: 'Bổ sung các thực phẩm giàu sắt như thịt bò, rau lá xanh đậm, hạt ngũ cốc. Nghỉ ngơi điều độ đúng giờ.'
  }
];

export const NEWS_ARTICLES: NewsArticle[] = [
  {
    id: 'news-1',
    title: 'Bệnh viện Đa khoa Thủy Nguyên nâng cấp hệ thống đăng ký khám bệnh tự động qua mã QR',
    category: 'tin-tuc',
    author: 'Ban Truyền Thông Y Tế - BVĐK Thủy Nguyên',
    summary: 'Giải pháp chuyển đổi số toàn diện giúp người bệnh rút ngắn thời gian xếp hàng chờ đến 80%, tối ưu hóa quy trình khám chữa bệnh tại khoa Khám Bệnh.',
    content: `Nhằm mang lại trải nghiệm y tế thuận lợi, hướng tới mô hình bệnh viện thông minh, Bệnh viện Đa khoa Thủy Nguyên đã chính thức triển khai phần mềm tiếp đón tự động và nhận diện thẻ BHYT thông qua ứng dụng VssID và căn cước công dân gắn chíp.\n\n[IMG:1]\n\nNgười bệnh khi đến khám chỉ cần quét mã QR tại ki-ốt tự động độc lập, máy sẽ tự động truy vấn thông tin bảo hiểm y tế hiển thị trên màn hình cảm ứng để người bệnh xác nhận tiện lợi và in phiếu thứ tự chỉ trong 10 giây. Hệ thống cũng liên kết trực tiếp với cổng đặt lịch trực tuyến của website để ưu tiên gọi tên đúng giờ hẹn của người bệnh đăng ký trước.\n\n[IMG:2]\n\nSong song với hệ thống ki-ốt tiếp đón, đội ngũ điều dưỡng hướng dẫn tại sảnh luôn sẵn sàng hỗ trợ người cao tuổi và các bệnh nhân lần đầu trải nghiệm quy trình số hóa, bảo đảm mọi người dân đều tiếp cận dịch vụ nhanh chóng và thân thiện nhất.`,
    publishDate: '01/06/2026',
    readTime: '3 phút đọc',
    imageUrl: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&q=80&w=900',
    views: 1248,
    likes: 186,
    shares: 42,
    galleryImages: [
      {
        url: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&q=80&w=900',
        caption: 'Khu vực sảnh tiếp đón thông minh với hệ thống lấy số thứ tự tự động tại Khoa Khám Bệnh.',
      },
      {
        url: 'https://images.unsplash.com/photo-1538108149393-fbbd81895907?auto=format&fit=crop&q=80&w=900',
        caption: 'Không gian chờ khám khang trang, hiển thị màn hình gọi số trực quan theo thời gian thực.',
      },
    ],
  },
  {
    id: 'news-2',
    title: 'Chương trình khám sức khỏe học đường định kỳ toàn diện năm học 2025 - 2026',
    category: 'thong-bao',
    author: 'Phòng Công Tác Xã Hội & Chỉ Đạo Tuyến',
    summary: 'Phối hợp cùng Phòng Giáo dục huyện Thủy Nguyên, ban giám đốc tổ chức đội bác sĩ lưu động khám sức khỏe chủ động cho học sinh mầm non và tiểu học trên địa bàn.',
    content: `Trong tháng 5 vừa qua, đội ngũ bác sĩ chuyên khoa Nhi, Răng Hàm Mặt, Tai Mũi Họng, và Mắt của Bệnh viện Đa khoa Thủy Nguyên đã thực hiện tầm soát sức khỏe học đường định kỳ cho hơn 5.000 học sinh tiểu học.\n\n[IMG:1]\n\nKết quả thăm khám chỉ ra xu hướng tăng của các tật khúc xạ mắt (gần 28% học sinh được chẩn đoán mắt yếu/cận) và vấn đề sâu răng học đường. Nhà trường và bệnh viện đã đồng gửi phiếu kết luận kèm tư vấn trực tiếp về cho từng phụ huynh để có biện pháp can thiệp sớm nhất, tránh ảnh hưởng lâu dài đến việc học tập của các con.\n\nPhụ huynh có thể mang phiếu sàng lọc đến trực tiếp quầy Lễ tân hoặc đăng ký lịch hẹn trực tuyến trên website để được ưu tiên tái khám chuyên sâu theo diện BHYT đúng tuyến.`,
    publishDate: '26/05/2026',
    readTime: '4 phút đọc',
    imageUrl: 'https://images.unsplash.com/photo-1581594693702-fbdc51b2763b?auto=format&fit=crop&q=80&w=900',
    views: 892,
    likes: 134,
    shares: 31,
    galleryImages: [
      {
        url: 'https://images.unsplash.com/photo-1584515901407-4b65e90a6761?auto=format&fit=crop&q=80&w=900',
        caption: 'Các bác sĩ chuyên khoa Nhi và Mắt trực tiếp thăm khám, tư vấn thị lực cho các em học sinh.',
      },
    ],
  },
  {
    id: 'news-3',
    title: 'Những kiến thức bắt buộc phải biết về bệnh Sốt xuất huyết lúc giao mùa',
    category: 'kien-thuc',
    author: 'BSCKI. Phạm Văn Duy - Khoa Nội Tổng Hợp',
    summary: 'Cách nhận biết đúng các triệu chứng sốt xuất huyết Dengue sớm, hướng dẫn chăm sóc y tế tại chỗ lành mạnh và thời điểm quyết định để đưa bệnh nhân nhập viện.',
    content: `Sốt xuất huyết Dengue là bệnh truyền nhiễm cấp tính do virus Dengue gây ra qua vật trung gian truyền bệnh là muỗi vằn. Bệnh xảy ra quanh năm nhưng thường bùng phát thành dịch lớn vào mùa mưa nhiệt đới ẩm thấp.\n\n[IMG:1]\n\nCác chuyên gia y tế tại Bệnh viện Đa khoa Thủy Nguyên khuyến cáo:\n1. Triệu chứng lâm sàng điển hình: Sốt cao đột ngột liên tục từ 2 đến 7 ngày, nhức đầu hai thái dương dữ dội, mỏi khớp cơ vai mông lớn, xuất hiện chấm xuất huyết dưới da hoặc chảy máu nướu răng.\n2. Sai lầm cực kỳ nguy hiểm: Tự ý mua thuốc kháng sinh uống (vô tác dụng với virus) hoặc dùng Aspirin, Ibuprofen để hạ sốt cho người bệnh vì những hoạt chất này tăng nguy cơ xuất huyết tiêu hóa dữ dội khó cầm.\n\n[IMG:2]\n\n3. Hãy chỉ dùng Paracetamol đơn chất liều 10-15mg/kg cân nặng mỗi 4-6 tiếng và bù nước điện giải oresol tích cực. Nếu thấy bệnh nhân nôn mửa liên tục, đau bụng vùng gan dữ dội, lờ đờ hoặc chảy máu cam thì ngay lập tức phải chuyển viện khẩn cấp.`,
    publishDate: '15/05/2026',
    readTime: '5 phút đọc',
    imageUrl: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&q=80&w=900',
    views: 2150,
    likes: 319,
    shares: 94,
    galleryImages: [
      {
        url: 'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&q=80&w=900',
        caption: 'Thăm khám sàng lọc và xét nghiệm công thức máu kịp thời giúp phát hiện sớm dấu hiệu cô đặc máu.',
      },
      {
        url: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=80&w=900',
        caption: 'Sử dụng thuốc hạ sốt và bù điện giải đúng chỉ dẫn bác sĩ, tuyệt đối không tự ý dùng Aspirin hay Ibuprofen.',
      },
    ],
  },
];
