// 10 lịch trình mẫu công khai của cộng đồng (Screen 1, 2, 4: lịch trình mẫu, dùng lại, xếp hạng điểm đến).
// Nạp trong prisma/seed.js. Chạy lại nhiều lần không bị trùng: mỗi lần xoá chuyến của các tài khoản mẫu rồi tạo lại.
// Giờ giấc, giá cả, toạ độ là số tham khảo gần đúng cho năm 2026.
import bcrypt from 'bcrypt';

export const SAMPLE_PASSWORD = 'Demo@123';

// Tác giả lịch trình (hiện "bởi ..." trên thẻ lịch trình mẫu)
export const sampleUsers = [
  { key: 'linh', fullName: 'Trần Thảo Linh', email: 'linh.tran@travelplan.vn' },
  { key: 'minh', fullName: 'Lê Quang Minh', email: 'minh.le@travelplan.vn' },
  { key: 'ha', fullName: 'Phạm Thu Hà', email: 'ha.pham@travelplan.vn' },
  { key: 'khang', fullName: 'Võ Đức Khang', email: 'khang.vo@travelplan.vn' },
];

const DAY_MS = 24 * 60 * 60 * 1000;
const date = (iso, offset = 0) => new Date(Date.parse(`${iso}T00:00:00Z`) + offset * DAY_MS);
const time = (hhmm) => new Date(`1970-01-01T${hhmm}:00Z`);

// Hoạt động: [ngày thứ (0 = ngày đầu), giờ bắt đầu, giờ kết thúc, tên, địa điểm, vĩ độ, kinh độ, ghi chú?]
// Khoản chi: [ngày thứ (-1 = trước chuyến), loại, mô tả, số tiền]
export const sampleTrips = [
  {
    author: 'linh', destination: 'Hội An', address: 'Hội An, Quảng Nam', lat: 15.8800584, lng: 108.3380469,
    title: 'Hội An 2N1Đ: phố cổ, đèn lồng và cao lầu', start: '2026-11-07', days: 2, budget: 2500000,
    description: 'Đi chậm trong phố cổ, thả đèn hoa đăng, ăn hết cao lầu, mì Quảng, bánh mì Phượng.',
    tags: ['OLD_TOWN', 'FOOD'], createdDaysAgo: 20, clones: 6,
    items: [
      [0, '08:00', '09:00', 'Bay / xe từ Đà Nẵng vào Hội An', 'Sân bay Đà Nẵng', 16.0439, 108.1993],
      [0, '10:00', '11:00', 'Nhận phòng homestay gần phố cổ', 'Phường Minh An', 15.8771, 108.3305],
      [0, '11:30', '12:30', 'Ăn trưa cao lầu', 'Cao lầu Thanh', 15.8784, 108.3282],
      [0, '14:00', '17:00', 'Dạo phố cổ, Chùa Cầu, nhà cổ Tấn Ký', 'Chùa Cầu', 15.8773, 108.3262, 'Mua vé tham quan phố cổ 120.000đ'],
      [0, '18:30', '20:30', 'Thả đèn hoa đăng sông Hoài, chợ đêm', 'Chợ đêm Nguyễn Hoàng', 15.8762, 108.3275],
      [1, '06:00', '08:00', 'Đạp xe ra cánh đồng Trà Quế', 'Làng rau Trà Quế', 15.9015, 108.3417],
      [1, '09:00', '11:00', 'Biển An Bàng, cà phê bãi biển', 'Biển An Bàng', 15.9132, 108.3563],
      [1, '11:30', '12:30', 'Bánh mì Phượng rồi trả phòng', 'Bánh mì Phượng', 15.8792, 108.3313],
    ],
    expenses: [
      [-1, 'ACCOMMODATION', 'Homestay 1 đêm phòng đôi', 450000],
      [0, 'TRANSPORT', 'Xe từ Đà Nẵng vào Hội An', 150000],
      [0, 'SIGHTSEEING', 'Vé tham quan phố cổ', 120000],
      [0, 'FOOD', 'Cao lầu, chè, ăn tối chợ đêm', 320000],
      [0, 'OTHER', 'Thả đèn hoa đăng', 50000],
      [1, 'TRANSPORT', 'Thuê xe đạp', 50000],
      [1, 'FOOD', 'Cà phê biển, bánh mì', 150000],
      [1, 'SHOPPING', 'Đèn lồng làm quà', 200000],
    ],
  },
  {
    author: 'minh', destination: 'Sa Pa', address: 'Sa Pa, Lào Cai', lat: 22.3363608, lng: 103.8437852,
    title: 'Sa Pa 3N2Đ: trekking bản Cát Cát, Tả Van và Fansipan', start: '2026-10-02', days: 3, budget: 3500000,
    description: 'Đi mùa lúa chín, trekking nhẹ qua các bản, một buổi lên đỉnh Fansipan bằng cáp treo.',
    tags: ['MOUNTAIN', 'TREKKING'], createdDaysAgo: 45, clones: 9,
    items: [
      [0, '05:30', '06:30', 'Xe giường nằm Hà Nội tới Sa Pa (đi đêm trước)', 'Bến xe Sa Pa', 22.3370, 103.8410],
      [0, '08:00', '09:00', 'Ăn sáng, gửi đồ ở homestay', 'Thị xã Sa Pa', 22.3364, 103.8438],
      [0, '09:30', '12:30', 'Trekking bản Cát Cát', 'Bản Cát Cát', 22.3283, 103.8317],
      [0, '18:00', '20:00', 'Lẩu cá hồi, dạo nhà thờ đá', 'Nhà thờ đá Sa Pa', 22.3353, 103.8426],
      [1, '08:00', '15:00', 'Trekking Lao Chải – Tả Van, ăn trưa nhà dân', 'Bản Tả Van', 22.3006, 103.8858, 'Thuê hướng dẫn viên người H\'Mông'],
      [1, '19:00', '20:30', 'Ngủ homestay Tả Van, nướng đồ', 'Bản Tả Van', 22.3006, 103.8858],
      [2, '08:00', '13:00', 'Cáp treo lên đỉnh Fansipan', 'Ga cáp treo Fansipan', 22.3333, 103.8217, 'Mang áo ấm, trên đỉnh có thể dưới 10°C'],
      [2, '17:00', '22:30', 'Xe về Hà Nội', 'Bến xe Sa Pa', 22.3370, 103.8410],
    ],
    expenses: [
      [-1, 'TRANSPORT', 'Xe giường nằm khứ hồi', 600000],
      [0, 'ACCOMMODATION', 'Homestay 2 đêm', 700000],
      [0, 'SIGHTSEEING', 'Vé bản Cát Cát', 150000],
      [0, 'FOOD', 'Lẩu cá hồi', 300000],
      [1, 'OTHER', 'Hướng dẫn viên trekking', 300000],
      [1, 'FOOD', 'Ăn trưa, tối ở bản', 250000],
      [2, 'SIGHTSEEING', 'Cáp treo Fansipan', 800000],
      [2, 'SHOPPING', 'Thổ cẩm, hạt dổi', 200000],
    ],
  },
  {
    author: 'ha', destination: 'Phú Quốc', address: 'Phú Quốc, Kiên Giang', lat: 10.289879, lng: 103.98402,
    title: 'Phú Quốc 4N3Đ cho nhóm bạn: lặn ngắm san hô, Hòn Thơm', start: '2026-11-19', days: 4, budget: 6500000,
    description: 'Nhóm 4 người, thuê xe máy tự đi. Một ngày tour 4 đảo, một ngày cáp treo Hòn Thơm.',
    tags: ['BEACH', 'FRIENDS'], createdDaysAgo: 5, clones: 4,
    items: [
      [0, '09:00', '10:00', 'Bay tới Phú Quốc, nhận xe máy', 'Sân bay Phú Quốc', 10.1698, 103.9931],
      [0, '11:00', '12:00', 'Nhận phòng resort bãi Trường', 'Bãi Trường', 10.1817, 103.9686],
      [0, '17:00', '19:00', 'Ngắm hoàng hôn Sunset Town', 'Sunset Town', 10.0287, 104.0189],
      [1, '08:00', '16:00', 'Tour 4 đảo, lặn ngắm san hô', 'Cảng An Thới', 10.0228, 104.0123, 'Mang kem chống nắng, đồ bơi'],
      [1, '19:00', '21:00', 'Chợ đêm Phú Quốc, ăn hải sản', 'Chợ đêm Phú Quốc', 10.2176, 103.9592],
      [2, '09:00', '15:00', 'Cáp treo Hòn Thơm, công viên nước', 'Ga cáp treo Hòn Thơm', 10.0281, 104.0060],
      [2, '17:30', '19:00', 'Bãi Sao tắm biển chiều', 'Bãi Sao', 10.0573, 104.0362],
      [3, '08:00', '10:00', 'Nhà thùng nước mắm, vườn tiêu', 'Vườn tiêu Phú Quốc', 10.2510, 103.9790],
      [3, '13:00', '14:00', 'Trả xe, ra sân bay', 'Sân bay Phú Quốc', 10.1698, 103.9931],
    ],
    expenses: [
      [-1, 'TRANSPORT', 'Vé máy bay khứ hồi', 2200000],
      [-1, 'ACCOMMODATION', 'Resort 3 đêm (chia 4)', 1500000],
      [0, 'TRANSPORT', 'Thuê xe máy 4 ngày', 400000],
      [1, 'SIGHTSEEING', 'Tour 4 đảo', 650000],
      [1, 'FOOD', 'Hải sản chợ đêm', 450000],
      [2, 'SIGHTSEEING', 'Cáp treo Hòn Thơm', 650000],
      [3, 'SHOPPING', 'Nước mắm, tiêu làm quà', 300000],
    ],
  },
  {
    author: 'khang', destination: 'Vũng Tàu', address: 'Vũng Tàu, Bà Rịa - Vũng Tàu', lat: 10.3459613, lng: 107.0842819,
    title: 'Vũng Tàu 1 ngày từ Sài Gòn dưới 1 triệu', start: '2026-11-22', days: 1, budget: 900000,
    description: 'Đi về trong ngày bằng xe máy: tượng Chúa, ngọn hải đăng, bánh khọt, tắm biển Bãi Sau.',
    tags: ['BEACH', 'BUDGET', 'FOOD'], createdDaysAgo: 3, clones: 12,
    items: [
      [0, '05:00', '07:30', 'Chạy xe máy từ Sài Gòn', 'Cầu Phú Mỹ', 10.7400, 106.7480],
      [0, '07:30', '08:30', 'Ăn sáng bánh khọt Gốc Vú Sữa', 'Bánh khọt Gốc Vú Sữa', 10.3476, 107.0798],
      [0, '09:00', '10:30', 'Leo tượng Chúa Kitô Vua', 'Tượng Chúa Kitô', 10.3256, 107.0844],
      [0, '11:00', '12:00', 'Ngọn hải đăng Vũng Tàu', 'Hải đăng Vũng Tàu', 10.3336, 107.0780],
      [0, '12:00', '13:30', 'Ăn trưa lẩu cá đuối', 'Lẩu cá đuối Hoàng Minh', 10.3528, 107.0947],
      [0, '14:00', '16:30', 'Tắm biển Bãi Sau', 'Bãi Sau', 10.3453, 107.0952],
      [0, '17:00', '19:30', 'Chạy xe về Sài Gòn', 'Vũng Tàu', 10.3460, 107.0843],
    ],
    expenses: [
      [0, 'TRANSPORT', 'Xăng xe máy khứ hồi', 150000],
      [0, 'FOOD', 'Bánh khọt', 80000],
      [0, 'FOOD', 'Lẩu cá đuối (chia 2)', 200000],
      [0, 'OTHER', 'Gửi xe, tắm nước ngọt', 50000],
      [0, 'FOOD', 'Nước, trái cây', 60000],
    ],
  },
  {
    author: 'minh', destination: 'Hà Giang', address: 'Hà Giang', lat: 22.823351, lng: 104.983649,
    title: 'Hà Giang loop 4N3Đ: Quản Bạ, Đồng Văn, Mã Pì Lèng', start: '2026-10-28', days: 4, budget: 4500000,
    description: 'Thuê xe máy ở thành phố Hà Giang, đi vòng cung Đồng Văn, đúng mùa hoa tam giác mạch.',
    tags: ['MOUNTAIN', 'FRIENDS', 'TREKKING'], createdDaysAgo: 30, clones: 15,
    items: [
      [0, '05:00', '06:00', 'Xe giường nằm tới Hà Giang, thuê xe máy', 'Thành phố Hà Giang', 22.8233, 104.9836],
      [0, '08:00', '11:00', 'Dốc Bắc Sum, cổng trời Quản Bạ', 'Cổng trời Quản Bạ', 23.0663, 104.9917],
      [0, '14:00', '17:00', 'Rừng thông Yên Minh, về Đồng Văn', 'Yên Minh', 23.1214, 105.1430],
      [1, '07:30', '09:00', 'Dinh thự họ Vương', 'Dinh thự họ Vương', 23.2066, 105.2117],
      [1, '10:00', '11:30', 'Cột cờ Lũng Cú', 'Cột cờ Lũng Cú', 23.3637, 105.3166],
      [1, '19:00', '21:00', 'Phố cổ Đồng Văn, ăn thắng cố', 'Phố cổ Đồng Văn', 23.2789, 105.3601],
      [2, '07:00', '10:00', 'Đèo Mã Pì Lèng, nhìn sông Nho Quế', 'Đèo Mã Pì Lèng', 23.2516, 105.4083, 'Đi chậm, đường đèo nhiều xe'],
      [2, '10:30', '13:00', 'Thuyền trên sông Nho Quế, hẻm Tu Sản', 'Bến thuyền sông Nho Quế', 23.2420, 105.4148],
      [3, '08:00', '14:00', 'Về thành phố qua Mèo Vạc, Du Già', 'Mèo Vạc', 23.1611, 105.4064],
    ],
    expenses: [
      [-1, 'TRANSPORT', 'Xe giường nằm khứ hồi Hà Nội', 700000],
      [0, 'TRANSPORT', 'Thuê xe máy 4 ngày + xăng', 900000],
      [0, 'ACCOMMODATION', 'Homestay 3 đêm', 750000],
      [1, 'SIGHTSEEING', 'Vé dinh thự, Lũng Cú', 60000],
      [1, 'FOOD', 'Thắng cố, cơm lam', 350000],
      [2, 'SIGHTSEEING', 'Thuyền sông Nho Quế', 150000],
      [2, 'FOOD', 'Ăn uống ngày 3', 300000],
      [3, 'SHOPPING', 'Chè Shan tuyết, mật ong bạc hà', 300000],
    ],
  },
  {
    author: 'ha', destination: 'Ninh Bình', address: 'Ninh Bình', lat: 20.2506149, lng: 105.9744536,
    title: 'Ninh Bình 2N1Đ: Tràng An, Hang Múa, chùa Bái Đính', start: '2026-11-14', days: 2, budget: 1800000,
    description: 'Cuối tuần từ Hà Nội, đi thuyền Tràng An, leo Hang Múa ngắm toàn cảnh Tam Cốc.',
    tags: ['MOUNTAIN', 'BUDGET'], createdDaysAgo: 12, clones: 7,
    items: [
      [0, '07:00', '09:00', 'Xe khách Hà Nội đi Ninh Bình', 'Bến xe Ninh Bình', 20.2539, 105.9727],
      [0, '09:30', '12:30', 'Đi thuyền Tràng An', 'Bến thuyền Tràng An', 20.2558, 105.9147],
      [0, '13:00', '14:00', 'Ăn trưa dê núi, cơm cháy', 'Tràng An', 20.2560, 105.9200],
      [0, '15:30', '17:30', 'Leo Hang Múa ngắm hoàng hôn', 'Hang Múa', 20.2266, 105.9330, 'Gần 500 bậc, mang giày đế bám'],
      [1, '08:00', '11:00', 'Chùa Bái Đính', 'Chùa Bái Đính', 20.2747, 105.8634],
      [1, '13:00', '15:00', 'Cố đô Hoa Lư', 'Cố đô Hoa Lư', 20.2863, 105.9087],
      [1, '16:00', '18:00', 'Xe về Hà Nội', 'Bến xe Ninh Bình', 20.2539, 105.9727],
    ],
    expenses: [
      [0, 'TRANSPORT', 'Xe khách khứ hồi', 240000],
      [0, 'SIGHTSEEING', 'Thuyền Tràng An', 250000],
      [0, 'FOOD', 'Dê núi, cơm cháy', 250000],
      [0, 'SIGHTSEEING', 'Vé Hang Múa', 100000],
      [0, 'ACCOMMODATION', 'Homestay Tam Cốc 1 đêm', 400000],
      [1, 'TRANSPORT', 'Thuê xe máy 1 ngày', 120000],
      [1, 'SIGHTSEEING', 'Vé Hoa Lư', 20000],
      [1, 'FOOD', 'Ăn uống ngày 2', 200000],
    ],
  },
  {
    author: 'linh', destination: 'Quy Nhơn', address: 'Quy Nhơn, Bình Định', lat: 13.7829673, lng: 109.2196634,
    title: 'Quy Nhơn 3N2Đ: Kỳ Co, Eo Gió và hải sản giá mềm', start: '2026-09-11', days: 3, budget: 3200000,
    description: 'Biển còn vắng, nước trong. Đi cano ra Kỳ Co, lặn Bãi Dứa, tối ăn ốc ở Xuân Diệu.',
    tags: ['BEACH', 'FOOD'], createdDaysAgo: 60, clones: 8,
    items: [
      [0, '10:00', '11:00', 'Bay tới Phù Cát, xe vào thành phố', 'Sân bay Phù Cát', 13.9550, 109.0422],
      [0, '15:00', '17:00', 'Ghềnh Ráng Tiên Sa, mộ Hàn Mặc Tử', 'Ghềnh Ráng', 13.7476, 109.2259],
      [0, '18:30', '20:30', 'Ốc và hải sản đường Xuân Diệu', 'Đường Xuân Diệu', 13.7690, 109.2350],
      [1, '07:00', '13:00', 'Cano Kỳ Co, lặn ngắm san hô Bãi Dứa', 'Kỳ Co', 13.6926, 109.2177],
      [1, '15:00', '17:30', 'Eo Gió ngắm hoàng hôn', 'Eo Gió', 13.8789, 109.2899],
      [2, '06:00', '07:30', 'Ngắm bình minh, cà phê bờ biển', 'Bãi biển Quy Nhơn', 13.7665, 109.2350],
      [2, '09:00', '11:00', 'Tháp Đôi, mua chả cá, nem chợ Huyện', 'Tháp Đôi', 13.7848, 109.2077],
      [2, '13:00', '14:00', 'Ra sân bay', 'Sân bay Phù Cát', 13.9550, 109.0422],
    ],
    expenses: [
      [-1, 'TRANSPORT', 'Vé máy bay khứ hồi', 1300000],
      [0, 'ACCOMMODATION', 'Khách sạn 2 đêm', 700000],
      [0, 'FOOD', 'Ốc, hải sản', 300000],
      [1, 'SIGHTSEEING', 'Tour cano Kỳ Co – Eo Gió', 450000],
      [1, 'FOOD', 'Ăn uống ngày 2', 250000],
      [2, 'SHOPPING', 'Chả cá, nem chợ Huyện', 200000],
    ],
  },
  {
    author: 'khang', destination: 'Huế', address: 'Huế, Thừa Thiên Huế', lat: 16.463713, lng: 107.590866,
    title: 'Huế 2N1Đ: Đại Nội, lăng tẩm và bún bò chính gốc', start: '2026-11-26', days: 2, budget: 2000000,
    description: 'Đại Nội buổi sáng, chiều thuê xe đạp đi lăng Minh Mạng, Khải Định. Tối nghe ca Huế trên sông Hương.',
    tags: ['OLD_TOWN', 'FOOD'], createdDaysAgo: 2, clones: 2,
    items: [
      [0, '07:00', '08:00', 'Bún bò Huế O Phượng', 'Bún bò O Phượng', 16.4682, 107.5908],
      [0, '08:30', '11:30', 'Tham quan Đại Nội', 'Đại Nội Huế', 16.4698, 107.5786],
      [0, '14:00', '17:00', 'Lăng Minh Mạng, lăng Khải Định', 'Lăng Khải Định', 16.3990, 107.5904],
      [0, '19:00', '20:30', 'Nghe ca Huế trên sông Hương', 'Bến Toà Khâm', 16.4692, 107.5890],
      [1, '06:00', '07:30', 'Chùa Thiên Mụ lúc sáng sớm', 'Chùa Thiên Mụ', 16.4537, 107.5447],
      [1, '09:00', '11:00', 'Chợ Đông Ba, mua mè xửng, tôm chua', 'Chợ Đông Ba', 16.4740, 107.5880],
      [1, '11:30', '12:30', 'Cơm hến, bánh bèo nậm lọc', 'Cồn Hến', 16.4777, 107.5933],
    ],
    expenses: [
      [-1, 'ACCOMMODATION', 'Khách sạn 1 đêm', 450000],
      [0, 'SIGHTSEEING', 'Vé Đại Nội + 2 lăng (combo)', 420000],
      [0, 'TRANSPORT', 'Thuê xe máy', 120000],
      [0, 'FOOD', 'Bún bò, ăn tối', 200000],
      [0, 'SIGHTSEEING', 'Thuyền ca Huế', 150000],
      [1, 'FOOD', 'Cơm hến, bánh bèo', 120000],
      [1, 'SHOPPING', 'Mè xửng, tôm chua', 250000],
    ],
  },
  {
    author: 'ha', destination: 'Đà Nẵng', address: 'Đà Nẵng', lat: 16.0544068, lng: 108.2021667,
    title: 'Đà Nẵng 3N2Đ: Bà Nà, Sơn Trà, biển Mỹ Khê', start: '2026-08-14', days: 3, budget: 4200000,
    description: 'Lịch trình nhẹ cho nhóm bạn lần đầu ra Đà Nẵng: một ngày Bà Nà, một ngày biển và Sơn Trà.',
    tags: ['BEACH', 'FRIENDS'], createdDaysAgo: 90, clones: 11,
    items: [
      [0, '09:00', '10:00', 'Bay tới Đà Nẵng, nhận phòng gần biển', 'Biển Mỹ Khê', 16.0607, 108.2468],
      [0, '15:00', '17:30', 'Bán đảo Sơn Trà, chùa Linh Ứng', 'Chùa Linh Ứng Sơn Trà', 16.1003, 108.2779],
      [0, '19:00', '21:00', 'Cầu Rồng, ăn hải sản', 'Cầu Rồng', 16.0612, 108.2270],
      [1, '07:30', '16:30', 'Bà Nà Hills, Cầu Vàng', 'Bà Nà Hills', 15.9977, 107.9881, 'Đi sớm để tránh đông'],
      [1, '19:00', '20:30', 'Mì Quảng, chè Liên', 'Mì Quảng Bà Mua', 16.0679, 108.2170],
      [2, '05:30', '08:00', 'Tắm biển Mỹ Khê buổi sáng', 'Biển Mỹ Khê', 16.0607, 108.2468],
      [2, '09:00', '11:30', 'Ngũ Hành Sơn', 'Ngũ Hành Sơn', 16.0034, 108.2638],
      [2, '14:00', '15:00', 'Ra sân bay', 'Sân bay Đà Nẵng', 16.0439, 108.1993],
    ],
    expenses: [
      [-1, 'TRANSPORT', 'Vé máy bay khứ hồi', 1500000],
      [0, 'ACCOMMODATION', 'Khách sạn 2 đêm (chia 2)', 600000],
      [0, 'FOOD', 'Hải sản tối ngày 1', 350000],
      [1, 'SIGHTSEEING', 'Vé Bà Nà Hills', 950000],
      [1, 'FOOD', 'Mì Quảng, chè', 120000],
      [2, 'SIGHTSEEING', 'Vé Ngũ Hành Sơn', 40000],
      [2, 'TRANSPORT', 'Grab trong thành phố', 250000],
    ],
  },
  {
    author: 'linh', destination: 'Mộc Châu', address: 'Mộc Châu, Sơn La', lat: 20.8443487, lng: 104.6391408,
    title: 'Mộc Châu 2N1Đ: đồi chè, mùa hoa cải, cà phê view núi', start: '2026-11-28', days: 2, budget: 1500000,
    description: 'Cuối tuần chill gần Hà Nội: đồi chè trái tim, rừng thông Bản Áng, hoa cải trắng tháng 11.',
    tags: ['MOUNTAIN', 'COFFEE', 'BUDGET'], createdDaysAgo: 1, clones: 3,
    items: [
      [0, '06:00', '11:00', 'Xe khách Hà Nội lên Mộc Châu', 'Thị trấn Mộc Châu', 20.8444, 104.6391],
      [0, '13:30', '15:30', 'Đồi chè trái tim', 'Đồi chè trái tim', 20.8270, 104.6830],
      [0, '16:00', '17:30', 'Vườn hoa cải trắng', 'Bản Hua Tạt', 20.8480, 104.7450],
      [0, '19:00', '21:00', 'Lẩu bê chao, sữa chua Mộc Châu', 'Thị trấn Nông trường', 20.8571, 104.6463],
      [1, '06:30', '08:30', 'Rừng thông Bản Áng', 'Rừng thông Bản Áng', 20.8212, 104.6658],
      [1, '09:00', '10:30', 'Cà phê view núi', 'Cà phê Mộc Châu', 20.8350, 104.6600],
      [1, '13:00', '18:00', 'Xe về Hà Nội', 'Thị trấn Mộc Châu', 20.8444, 104.6391],
    ],
    expenses: [
      [0, 'TRANSPORT', 'Xe khách khứ hồi', 400000],
      [0, 'ACCOMMODATION', 'Homestay 1 đêm', 350000],
      [0, 'SIGHTSEEING', 'Vé đồi chè, vườn hoa', 60000],
      [0, 'FOOD', 'Lẩu bê chao', 200000],
      [1, 'FOOD', 'Cà phê, ăn sáng', 100000],
      [1, 'SHOPPING', 'Sữa chua, mứt mận', 200000],
    ],
  },
];

/** Tạo tài khoản mẫu + 10 chuyến công khai + vài bản sao (để có số lượt "dùng lại" và xếp hạng). */
export async function seedSampleTrips(prisma, destinationIdByName) {
  const passwordHash = await bcrypt.hash(SAMPLE_PASSWORD, 10);
  const users = {};
  for (const u of sampleUsers) {
    users[u.key] = await prisma.user.upsert({
      where: { email: u.email },
      update: { fullName: u.fullName },
      create: { fullName: u.fullName, email: u.email, passwordHash },
    });
  }
  const userIds = Object.values(users).map((u) => u.id);
  await prisma.trip.deleteMany({ where: { userId: { in: userIds } } });

  const now = Date.now();
  for (const t of sampleTrips) {
    const owner = users[t.author];
    const startDate = date(t.start);
    const endDate = date(t.start, t.days - 1);
    const trip = await prisma.trip.create({
      data: {
        userId: owner.id,
        destinationId: destinationIdByName[t.destination] ?? null,
        title: t.title,
        destination: t.destination,
        address: t.address,
        latitude: t.lat,
        longitude: t.lng,
        startDate,
        endDate,
        budget: t.budget,
        description: t.description,
        isPublic: true,
        tags: t.tags,
        createdAt: new Date(now - t.createdDaysAgo * DAY_MS),
        items: {
          create: t.items.map(([d, start, end, activity, location, latitude, longitude, note]) => ({
            activityDate: date(t.start, d),
            startTime: time(start),
            endTime: time(end),
            activity,
            location,
            latitude,
            longitude,
            note: note ?? null,
          })),
        },
        expenses: {
          create: t.expenses.map(([d, category, description, amount]) => ({
            category,
            description,
            amount,
            expenseDate: date(t.start, d),
          })),
        },
      },
    });

    // Bản sao riêng tư của các tài khoản mẫu khác → lượt "dùng lại" (cloneCount) cho sắp xếp "Phổ biến nhất".
    const others = userIds.filter((id) => id !== owner.id);
    await prisma.trip.createMany({
      data: Array.from({ length: t.clones }, (_, i) => ({
        userId: others[i % others.length],
        clonedFromId: trip.id,
        destinationId: trip.destinationId,
        title: t.title,
        destination: t.destination,
        address: t.address,
        latitude: t.lat,
        longitude: t.lng,
        startDate: date('2026-12-20'),
        endDate: date('2026-12-20', t.days - 1),
        budget: t.budget,
        isPublic: false,
        tags: t.tags,
        // rải đều từ lúc đăng tới hôm nay: chỉ lịch trình mới đăng mới có nhiều lượt dùng lại trong 7 ngày (Screen 1 thịnh hành)
        createdAt: new Date(now - ((t.clones - i) / (t.clones + 1)) * t.createdDaysAgo * DAY_MS),
      })),
    });
  }
  return sampleTrips.length;
}
