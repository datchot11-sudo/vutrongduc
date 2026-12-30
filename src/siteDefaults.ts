/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { HospitalContact, PaymentBankConfig, SiteContentConfig } from './types.js';

export const DEFAULT_PAYMENT_BANK_CONFIG: PaymentBankConfig = {
  mode: 'vietqr',
  bankBin: '970415',
  bankShortName: 'VietinBank',
  bankName: 'Ngân hàng TMCP Công Thương Việt Nam (VietinBank)',
  accountNumber: '1018594235489',
  accountName: 'BENH VIEN DA KHOA THUY NGUYEN',
  customImageUrl: '',
};

export const DEFAULT_SITE_CONTENT: SiteContentConfig = {
  home: {
    heroSlides: [
      {
        id: 'slide-1',
        title: 'Chung Tay Vì Sức Khỏe Cộng Đồng',
        subtitle: 'BỆNH VIỆN ĐA KHOA THỦY NGUYÊN HẢI PHÒNG',
        description:
          'Nơi kết hợp hoàn hảo giữa đội ngũ chuyên gia giàu kinh nghiệm y đức và trang thiết bị hiện đại hàng đầu nhằm đem đến dịch vụ y tế an toàn, tận tâm nhất dành cho bạn.',
        image: 'https://images.unsplash.com/photo-1587351021355-a479a299d2f9?auto=format&fit=crop&q=80&w=1200',
        tag: 'Bệnh Viện Hạng I',
        ctaText: 'Đăng Ký Khám Bệnh',
        ctaTarget: 'dat-lich',
        secondaryText: 'Khám phá Đội Ngũ Bác Sĩ',
        secondaryTarget: 'bac-si',
      },
      {
        id: 'slide-2',
        title: 'Đội Ngũ Bác Sĩ Chuyên Khoa Đầu Ngành',
        subtitle: 'TẬN TÂM - SÁNG TẠO - CHUYÊN NGHIỆP',
        description:
          'Các Thầy thuốc ưu tú, Thạc sĩ, Bác sĩ chuyên khoa giàu kinh nghiệm, không ngừng nghiên cứu khoa học để mang lại tỷ lệ hồi phục và sự hài lòng tuyệt đối của người bệnh.',
        image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=1200',
        tag: 'Đội Ngũ Chuyên Gia',
        ctaText: 'Đặt Lịch Hẹn Ngay',
        ctaTarget: 'dat-lich',
        secondaryText: 'Chuyên Khoa Điển Hình',
        secondaryTarget: 'khoa-phong',
      },
      {
        id: 'slide-3',
        title: 'Hạ Tầng Hiện Đại - Đột Phá Chuyển Đổi Số',
        subtitle: 'TIÊN PHONG CHẨN ĐOÁN VÀ ĐIỀU TRỊ',
        description:
          'Đầu tư đồng bộ hệ thống máy MRI, CT đa lát cắt, máy siêu âm màu 4D chất lượng cao. Đăng ký trực tuyến, kiểm tra bệnh án, kết quả sức khỏe thần tốc qua QR Code cá nhân.',
        image: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&q=80&w=1200',
        tag: 'Hạ Tầng Số Hóa',
        ctaText: 'Tra Cứu Kết Quả Sức Khỏe',
        ctaTarget: 'tra-cuu',
        secondaryText: 'Xem Tin Tức Y Học',
        secondaryTarget: 'tin-tuc',
      },
    ],
    trustStats: [
      { id: 'ts-1', number: '550+', label: 'Giường bệnh thực kê' },
      { id: 'ts-2', number: '320+', label: 'Y bác sĩ & điều dưỡng' },
      { id: 'ts-3', number: '25+', label: 'Chuyên khoa lâm sàng' },
      { id: 'ts-4', number: '24/7', label: 'Thường trực cấp cứu' },
    ],
    quickAccessEyebrow: 'Dịch Vụ Y Tế Trực Tuyến',
    quickAccessTitle: 'Truy Cập Nhanh Các Chuyên Mục',
    quickAccessDescription:
      'Lựa chọn chuyên mục phù hợp để tìm hiểu thông tin bệnh viện, đăng ký lịch khám bệnh, tra cứu kết quả xét nghiệm hoặc cập nhật tin tức y khoa.',
    quickPages: [
      {
        id: 'gioi-thieu',
        step: '01',
        title: 'Giới Thiệu Bệnh Viện',
        desc: 'Tổng quan chặng đường phát triển, khoa phòng chuyên môn và đội ngũ y bác sĩ.',
        cta: 'Xem Giới Thiệu',
      },
      {
        id: 'dat-lich',
        step: '02',
        title: 'Đăng Ký Lịch Khám',
        desc: 'Đặt hẹn khám trực tuyến nhanh gọn, chủ động chọn chuyên khoa, bác sĩ và khung giờ.',
        cta: 'Đăng Ký Ngay',
      },
      {
        id: 'tra-cuu',
        step: '03',
        title: 'Tra Cứu Kết Quả',
        desc: 'Xem chỉ số xét nghiệm, kết quả chẩn đoán hình ảnh và lời dặn bác sĩ từ xa.',
        cta: 'Tra Cứu Hồ Sơ',
      },
      {
        id: 'tin-tuc',
        step: '04',
        title: 'Tin Tức & Sức Khỏe',
        desc: 'Cập nhật hoạt động bệnh viện, thông báo BHYT và cẩm nang y học cộng đồng.',
        cta: 'Đọc Tin Tức',
      },
    ],
  },
  intro: {
    bannerEyebrow: 'Bệnh Viện Đa Khoa Thủy Nguyên Hải Phòng',
    bannerTitle: 'Giới Thiệu Tổng Quan & Đội Ngũ',
    bannerDescription:
      'Hơn nửa thế kỷ đồng hành vì sức khỏe nhân dân, quy tụ hệ thống khoa phòng đồng bộ cùng đội ngũ y bác sĩ chuyên khoa tận tâm.',
    supportCards: [
      {
        id: 'sc-1',
        title: 'Dịch Vụ Cấp Cứu 24/7',
        desc: 'Đội ngũ trực ban cấp cứu hồi sức thường trực phản ứng nhanh, cơ động sẵn sàng xử lý mọi ca bệnh.',
        badge: 'Điện thoại: 0225 3859 135',
        iconKey: 'clock',
      },
      {
        id: 'sc-2',
        title: 'Khám Bảo Hiểm Y Tế (BHYT)',
        desc: 'Áp dụng đầy đủ quyền lợi bảo lãnh đúng tuyến và trái tuyến thuận lợi đúng theo thông tư Bộ Y tế hiện hành.',
        badge: 'Thủ tục nhanh chóng',
        iconKey: 'shield',
      },
      {
        id: 'sc-3',
        title: 'Khám Sức Khỏe Doanh Nghiệp',
        desc: 'Thiết kế gói kiểm tra sức khỏe tổng quát riêng biệt định kỳ cho các công ty, cụm công nghiệp tại Thủy Nguyên.',
        badge: 'Chiết khấu ưu đãi',
        iconKey: 'sparkles',
      },
    ],
    historyEyebrow: 'Lịch Sử & Sứ Mệnh',
    historyTitle: 'Hơn Nửa Thế Kỷ Đồng Hành và Bảo Vệ Sức Khỏe Cộng Đồng',
    historyDescription:
      'Thành lập từ những năm gian khó đấu tranh cách mạng, Bệnh viện Đa khoa Thủy Nguyên luôn tự hào là điểm tựa y tế tin cậy của thành phố Hải Phòng. Chúng tôi không ngừng phấn đấu vươn mình, đổi mới hạ tầng, đào tạo nâng cấp chuyên sâu nguồn nhân lực y khoa nhằm cung cấp giải pháp chăm sóc sức khỏe toàn diện.',
    historyQuote:
      '"Lấy sức khỏe người bệnh làm tôn chỉ hoạt động, chúng tôi liên tục cải tiến quy trình số hóa, đặt lịch linh hoạt và tối ưu tiện ích để người dân tiếp cận y học hiện đại ngay tại địa phương."',
    awardsEyebrow: 'Cam Kết Y Đức',
    awardsTitle: 'Danh Hiệu & Thành Tựu Tiêu Biểu',
    awardsList: [
      'Đơn vị văn hóa xuất sắc của Thành phố Hải Phòng nhiều năm liền.',
      'Huân chương Lao động hạng Ba do Chủ tịch nước trao tặng.',
      'Điểm chất lượng bệnh viện đạt chuẩn cao, phục vụ tận tâm chuyên nghiệp.',
    ],
    statItems: [
      { id: 'si-1', value: '550+', label: 'Giường bệnh thực kê', sub: 'Quy trình vận hành tối ưu hóa' },
      { id: 'si-2', value: '320+', label: 'Y bác sĩ & Cán bộ y tế', sub: 'Giàu y đức, trình độ đại học trở lên' },
      { id: 'si-3', value: '25+', label: 'Chuyên khoa lâm sàng', sub: 'Đầy đủ phòng khám chuyên khoa' },
      { id: 'si-4', value: '50+', label: 'Năm hoạt động cống hiến', sub: 'Được Đảng & Nhà nước trao tặng huân chương' },
    ],
    deptSectionEyebrow: 'Khối Lâm Sàng & Cận Lâm Sàng',
    deptSectionTitle: 'Chuyên Khoa Chuyên Môn Điển Hình',
    deptSectionDescription:
      'Hệ thống các khoa lâm sàng và cận lâm sàng được tổ chức bài bản, liên tục nâng cấp công nghệ điều trị hiện đại nhằm nâng tầm sức khỏe cộng đồng.',
    doctorSectionEyebrow: 'Đội Ngũ Y Bác Sĩ',
    doctorSectionTitle: 'Y Bác Sĩ Tiêu Biểu Thủy Nguyên',
    doctorSectionDescription:
      'Hội tụ các chuyên gia đầu ngành giỏi chuyên môn, tận tâm hết mình hỗ trợ vì sức khỏe và bình an của bạn và gia đình.',
  },
  footer: {
    brandTitle: 'Bệnh Viện Đa Khoa',
    brandSubtitle: 'Thủy Nguyên Hải Phòng',
    description:
      'Thành lập và cống hiến vì sức sống lâu dài bền vững của nhân dân Thủy Nguyên và Thành phố Hoa phượng đỏ. Luôn phấn đấu hết lòng xây dựng mô hình y tế chuẩn mực cao.',
    rankTitle: 'Bệnh Viện Hạng I',
    rankSubtitle: 'Sở Y tế Thành phố Hải Phòng',
    quickLinksTitle: 'Liên Kết Nhanh',
    quickLinks: [
      { label: 'Trang Chủ', target: 'trang-chu' },
      { label: 'Giới Thiệu Chung', target: 'gioi-thieu' },
      { label: 'Khoa Phòng Chuyên Môn', target: 'khoa-phong' },
      { label: 'Đội Ngũ Bác Sĩ', target: 'bac-si' },
      { label: 'Tin Tức Hoạt Động', target: 'tin-tuc' },
    ],
    actionLinksTitle: 'Cổng Tiếp Đón',
    actionLinks: [
      { label: 'Đặt lịch khám bệnh', target: 'dat-lich' },
      { label: 'Tra cứu kết quả xét nghiệm', target: 'tra-cuu' },
      { label: 'Liên hệ & Gọi tổng đài', target: 'lien-he' },
    ],
    infoTitle: 'Thông Tin Khác',
    workingHoursLabel: 'Khám hành chính: Thứ 2 - Thứ 6',
    workingHoursDetail: 'Sáng: 07:00 - 11:30 | Chiều: 13:30 - 17:00',
    copyrightText:
      '© 2026 Bản quyền thuộc về Bệnh viện Đa khoa Thủy Nguyên Hải Phòng. Trang web phát triển tương thích cao.',
    privacyLabel: 'Chính sách bảo mật',
    termsLabel: 'Điều khoản dịch vụ',
  },
};

export const DEFAULT_HOSPITAL_CONTACT: HospitalContact = {
  hotline: '1900 9095',
  emergency: '0225 3859 135',
  email: 'bvdkthuynguyen@gmail.com',
  address: 'Thôn Bạch Đằng, Xã Thủy Sơn, Huyện Thủy Nguyên, Thành phố Hải Phòng, Việt Nam',
};

export const DEFAULT_PAYMENT_QR_CODE =
  'https://images.unsplash.com/photo-1614741118887-7a4ee193a5fa?auto=format&fit=crop&q=80&w=300';
