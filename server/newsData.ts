// Bài viết mẫu, xếp từ mới đến cũ. Nội dung sức khỏe mang tính phổ biến kiến thức chung.
import type { NewsArticle, NewsCategoryId } from '../src/types.js';

type Draft = [category: NewsCategoryId, daysAgo: number, photo: string, title: string, summary: string, content: string];

const HEALTH = '1505751172876-fa1923c5c528';
const CLINIC = '1576091160399-112ba8d25d1d';
const WARD = '1519494026892-80bbd2d6fd0d';
const LAB = '1579684385127-1ef15d508118';
const DOCTOR = '1559839734-2b71ea197ec2';

const DRAFTS: Draft[] = [
  ['thong-bao', 3, CLINIC, 'Hướng dẫn đặt lịch khám trực tuyến trong 3 bước', 'Chọn khoa và bác sĩ, điền thông tin, nhận phiếu hẹn có số thứ tự. Người bệnh không cần tạo tài khoản trước.',
`Người bệnh có thể đặt lịch khám ngay trên website, không cần xếp hàng lấy số.

Bước 1: Vào mục Đăng Ký Lịch Khám, chọn chuyên khoa, bác sĩ, ngày và khung giờ còn trống.

Bước 2: Điền họ tên, ngày sinh, số điện thoại, số CCCD và mã thẻ BHYT nếu có.

Bước 3: Kiểm tra lại thông tin rồi xác nhận. Hệ thống cấp mã phiếu và số thứ tự, người bệnh chụp lại màn hình hoặc ghi mã phiếu.

Khi đến viện, người bệnh có mặt trước giờ hẹn 15 phút và đọc mã phiếu tại quầy tiếp đón. Nếu bận, hãy hủy phiếu trên website để nhường chỗ cho người khác.`],
  ['kien-thuc', 6, HEALTH, 'Nhận biết sớm đột quỵ: nhớ quy tắc FAST', 'Méo miệng, yếu tay chân, nói khó là ba dấu hiệu cần gọi cấp cứu ngay, không chờ theo dõi tại nhà.',
`Đột quỵ xảy ra khi dòng máu lên não bị gián đoạn. Càng được điều trị sớm, người bệnh càng có cơ hội hồi phục.

F (Face): yêu cầu người bệnh cười, quan sát xem một bên mặt có bị xệ không.

A (Arm): yêu cầu giơ hai tay, xem một tay có rơi xuống không.

S (Speech): yêu cầu nhắc lại một câu đơn giản, xem có nói ngọng hoặc không nói được không.

T (Time): nếu có bất kỳ dấu hiệu nào ở trên, gọi cấp cứu ngay và ghi lại thời điểm bắt đầu.

Trong lúc chờ, đặt người bệnh nằm nghiêng nếu nôn. Không cho ăn uống, không cạo gió, không chích máu đầu ngón tay và không tự cho uống thuốc.`],
  ['kien-thuc', 11, CLINIC, 'Đo huyết áp tại nhà thế nào cho đúng?', 'Nghỉ 5 phút trước khi đo, ngồi đúng tư thế và ghi lại kết quả giúp bác sĩ điều chỉnh thuốc chính xác hơn.',
`Tăng huyết áp thường không gây triệu chứng rõ ràng, vì vậy đo tại nhà rất hữu ích.

Trước khi đo, nghỉ ngơi ít nhất 5 phút, không uống cà phê, không hút thuốc trong 30 phút.

Ngồi tựa lưng, hai bàn chân đặt trên sàn, tay đặt trên bàn sao cho băng quấn ngang mức tim. Không nói chuyện khi đo.

Đo 2 lần, cách nhau 1-2 phút, vào buổi sáng trước khi uống thuốc và buổi tối. Ghi lại cả hai kết quả.

Hãy đi khám nếu huyết áp đo tại nhà thường xuyên từ 135/85 mmHg trở lên. Nếu huyết áp rất cao kèm đau ngực, khó thở hoặc yếu tay chân, cần đến cấp cứu ngay.`],
  ['thong-bao', 16, WARD, 'Giấy tờ cần mang khi khám bằng thẻ BHYT', 'Người bệnh mang CCCD gắn chíp hoặc ứng dụng VssID; trẻ em mang thêm giấy khai sinh khi cần.',
`Để làm thủ tục nhanh, người bệnh khám BHYT nên chuẩn bị:

1. CCCD gắn chíp, hoặc thẻ BHYT, hoặc thẻ BHYT trên ứng dụng VssID.

2. Giấy chuyển tuyến hoặc giấy hẹn khám lại, nếu có.

3. Đơn thuốc và kết quả xét nghiệm của lần khám gần nhất.

4. Với trẻ nhỏ: thẻ BHYT của trẻ và giấy khai sinh nếu thẻ chưa có ảnh.

Mức hưởng phụ thuộc vào loại thẻ và tuyến khám. Người bệnh hỏi trực tiếp quầy tiếp đón hoặc gọi tổng đài để được hướng dẫn theo trường hợp cụ thể.`],
  ['kien-thuc', 24, DOCTOR, 'Trẻ bị sốt: khi nào theo dõi, khi nào đi viện?', 'Phần lớn cơn sốt do virus tự khỏi, nhưng một số dấu hiệu cần đưa trẻ đi khám ngay.',
`Sốt là phản ứng của cơ thể khi chống lại nhiễm trùng. Điều quan trọng là quan sát toàn trạng của trẻ, không chỉ nhìn vào con số trên nhiệt kế.

Tại nhà, cho trẻ mặc thoáng, uống nhiều nước, dùng thuốc hạ sốt chứa paracetamol theo cân nặng và đúng khoảng cách giữa các liều. Không dùng aspirin cho trẻ.

Đưa trẻ đi khám ngay khi trẻ dưới 3 tháng tuổi bị sốt, sốt trên 39 độ không hạ, sốt quá 2-3 ngày, li bì, bỏ bú, nôn nhiều, thở nhanh, co giật hoặc có chấm xuất huyết trên da.

Khi trẻ co giật, đặt trẻ nằm nghiêng, nới rộng quần áo, không nhét bất cứ thứ gì vào miệng trẻ và gọi cấp cứu.`],
  ['kien-thuc', 33, LAB, 'Đọc kết quả xét nghiệm máu: các chỉ số thường gặp', 'Glucose, cholesterol, men gan và creatinine nói lên điều gì, và vì sao không nên tự kết luận từ một chỉ số.',
`Glucose đói phản ánh lượng đường trong máu. Kết quả cao cần được xét nghiệm lại và kiểm tra thêm HbA1c.

Cholesterol và triglycerides cho biết tình trạng mỡ máu, liên quan đến nguy cơ tim mạch.

AST và ALT là men gan, có thể tăng do gan nhiễm mỡ, viêm gan, rượu bia hoặc một số loại thuốc.

Creatinine giúp đánh giá chức năng thận.

Khoảng tham chiếu có thể khác nhau giữa các phòng xét nghiệm. Một chỉ số lệch nhẹ chưa chắc là bệnh. Hãy mang kết quả đến bác sĩ để được giải thích cùng triệu chứng và tiền sử của mình.`],
  ['tin-tuc', 41, WARD, 'Tra cứu kết quả khám trên website: xem lại hồ sơ mọi lúc', 'Người bệnh nhập mã phiếu, số điện thoại, CCCD hoặc mã BHYT để xem chẩn đoán, đơn thuốc và lời dặn của bác sĩ.',
`Sau khi bác sĩ hoàn tất ca khám, hồ sơ được cập nhật lên website để người bệnh xem lại khi cần.

Vào mục Tra Cứu Kết Quả, nhập mã phiếu khám, số điện thoại, số CCCD hoặc mã BHYT đã đăng ký. Nếu có nhiều lần khám, hệ thống hiển thị danh sách để chọn.

Người bệnh có tài khoản còn xem được lịch hẹn sắp tới, toàn bộ đơn thuốc và cập nhật thông tin cá nhân tại Cổng bệnh nhân.

Hồ sơ sức khỏe là thông tin riêng tư. Không chia sẻ mã phiếu và số CCCD cho người lạ.`],
  ['kien-thuc', 52, HEALTH, 'Dùng kháng sinh đúng cách để tránh kháng thuốc', 'Kháng sinh không có tác dụng với cảm cúm do virus. Tự ý mua hoặc ngừng sớm đều có hại.',
`Kháng sinh chỉ điều trị nhiễm khuẩn, không chữa được cảm lạnh, cúm và phần lớn trường hợp viêm họng do virus.

Chỉ dùng khi có đơn của bác sĩ, uống đúng liều, đúng giờ và đủ số ngày.

Không dùng lại đơn cũ, không dùng chung thuốc với người khác và không để dành thuốc thừa.

Báo cho bác sĩ nếu từng dị ứng thuốc, đang mang thai, cho con bú hoặc có bệnh gan, thận.

Ngừng thuốc và đến cơ sở y tế ngay nếu nổi mẩn, sưng môi, khó thở sau khi uống.`],
  ['kien-thuc', 66, DOCTOR, 'Các mốc khám thai quan trọng mẹ bầu cần nhớ', 'Khám đúng mốc giúp phát hiện sớm bất thường và theo dõi sự phát triển của thai nhi.',
`Mỗi thai phụ có thể cần lịch khám khác nhau, nhưng có một số mốc không nên bỏ lỡ.

Tuần 6-8: xác định vị trí thai, tim thai và tuổi thai.

Tuần 11-13: siêu âm đo độ mờ da gáy, làm các xét nghiệm sàng lọc.

Tuần 18-22: siêu âm hình thái thai nhi.

Tuần 24-28: xét nghiệm dung nạp đường huyết để tìm đái tháo đường thai kỳ.

Tuần 32 trở đi: theo dõi tăng trưởng, ngôi thai và lên kế hoạch sinh.

Đến viện ngay nếu ra máu, đau bụng nhiều, vỡ ối, nhức đầu kèm nhìn mờ hoặc thai máy ít hơn bình thường.`],
  ['thong-bao', 80, CLINIC, 'Lưu ý khi đến khám và lấy máu xét nghiệm', 'Nhịn ăn đúng thời gian, mang theo đơn thuốc đang dùng và mặc áo dễ xắn tay.',
`Với xét nghiệm đường huyết đói và mỡ máu, người bệnh thường cần nhịn ăn khoảng 8 giờ, vẫn uống nước lọc bình thường.

Không uống rượu bia trong 24 giờ trước khi lấy máu.

Mang theo danh sách thuốc đang dùng. Không tự ý ngừng thuốc huyết áp hoặc thuốc tiểu đường nếu bác sĩ chưa dặn.

Mặc áo rộng, dễ xắn tay. Sau khi lấy máu, ấn giữ bông khoảng 5 phút và ngồi nghỉ nếu thấy chóng mặt.

Người dễ ngất khi lấy máu nên báo trước để được nằm trong lúc lấy.`],
  ['kien-thuc', 95, HEALTH, 'Phòng cận thị học đường: quy tắc 20-20-20', 'Nghỉ mắt đều đặn và chơi ngoài trời mỗi ngày giúp giảm nguy cơ cận thị ở trẻ.',
`Trẻ học và dùng thiết bị điện tử ở khoảng cách gần trong thời gian dài dễ bị mỏi mắt và tăng nguy cơ cận thị.

Quy tắc 20-20-20: cứ 20 phút nhìn gần, nhìn xa khoảng 6 mét trong 20 giây.

Khuyến khích trẻ hoạt động ngoài trời khoảng 2 giờ mỗi ngày.

Giữ khoảng cách từ mắt đến sách 30-35 cm, bàn học đủ sáng và ngồi thẳng lưng.

Đưa trẻ đi khám mắt mỗi 6-12 tháng, hoặc sớm hơn nếu trẻ nheo mắt, ngồi sát tivi hoặc kêu nhức đầu.`],
  ['kien-thuc', 118, LAB, 'Sống khỏe cùng đái tháo đường type 2', 'Ăn uống điều độ, vận động và tái khám đều giúp kiểm soát đường huyết và ngừa biến chứng.',
`Đái tháo đường type 2 có thể kiểm soát tốt nếu người bệnh tuân thủ điều trị.

Ưu tiên rau xanh, chất đạm nạc và ngũ cốc nguyên hạt. Hạn chế nước ngọt, bánh kẹo và ăn quá nhiều cơm trắng trong một bữa.

Đi bộ nhanh hoặc vận động vừa sức ít nhất 150 phút mỗi tuần.

Kiểm tra bàn chân hằng ngày để phát hiện sớm vết xước, phồng rộp.

Khi run tay, vã mồ hôi, đói cồn cào, có thể đang hạ đường huyết. Hãy uống nước đường hoặc ngậm kẹo rồi đo lại đường huyết. Nếu người bệnh lơ mơ, gọi cấp cứu và không cố cho ăn uống.`],
];

const photoUrl = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&q=80&w=900`;

export const EXTRA_NEWS: NewsArticle[] = DRAFTS.map(([category, daysAgo, photo, title, summary, content], i) => ({
  id: `news-${i + 4}`,
  title,
  category,
  summary,
  content,
  publishDate: new Date(Date.now() - daysAgo * 86_400_000).toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'Asia/Ho_Chi_Minh',
  }),
  readTime: `${Math.max(2, Math.round(content.split(/\s+/).length / 90))} phút đọc`,
  imageUrl: photoUrl(photo),
  author: 'Ban Biên Tập Y Khoa - BVĐK Thủy Nguyên',
  views: 90 + daysAgo * 7 + i * 13,
  likes: 8 + daysAgo,
  shares: 2 + (daysAgo % 9),
  galleryImages: [],
}));
