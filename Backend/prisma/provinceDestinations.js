// Mở rộng Điểm đến (UC 8) cho đủ 34 tỉnh thành sau sắp xếp đơn vị hành chính 2025 (NQ 202/2025/QH15, hiệu lực 01/07/2025).
// 14 điểm đến cũ đã phủ 12 tỉnh thành; file này thêm 22 tỉnh thành còn lại, mỗi tỉnh một điểm đến mang tên tỉnh.
// Ảnh: frontend/img/destinations/SLUG.jpg (nguồn trong frontend/img/destinations/NGUON-ANH.md).
// Chi phí, nhiệt độ, thời gian di chuyển và tọa độ là số tham khảo gần đúng, nhóm đối chiếu lại trước khi công bố.

const costs = (transport, lodging, food, tickets) => [
  { category: 'TRANSPORT', amount: transport, note: 'Khứ hồi', sortOrder: 1 },
  { category: 'LODGING', amount: lodging, note: '2 đêm', sortOrder: 2 },
  { category: 'FOOD', amount: food, note: '3 ngày', sortOrder: 3 },
  { category: 'TICKETS', amount: tickets, note: 'Các điểm tham quan chính', sortOrder: 4 },
];
const spot = (name, category, description, latitude, longitude) => ({ name, category, description, latitude, longitude });

// Nhiệt độ trung bình theo tháng dùng chung cho các vùng khí hậu gần giống nhau.
const T_DELTA = [17, 18, 20, 24, 28, 30, 30, 29, 28, 25, 21, 18];
const T_NORTH_CENTRAL = [18, 19, 21, 25, 29, 31, 31, 30, 28, 25, 22, 19];
const T_SOUTH = [26, 27, 28, 29, 29, 28, 28, 28, 28, 27, 27, 26];

const P = (base, detail) => ({ base, detail: { name: base.name, ...detail } });

export const provinceDestinations = [
  P(
    { name: 'Hà Nội', address: 'Hà Nội, Việt Nam', latitude: 21.0277644, longitude: 105.8341598, description: 'Thủ đô nghìn năm văn hiến với phố cổ và hồ Gươm' },
    {
      slug: 'ha-noi', province: 'Hà Nội', region: 'NORTH', category: 'CULTURE',
      bestMonths: [3, 4, 10, 11, 12], specialMonths: [10, 11], specialNote: 'Mùa hoa sữa và cốm làng Vòng',
      avgTempByMonth: [17, 18, 20, 24, 28, 30, 30, 29, 28, 26, 22, 19],
      tags: ['Phố cổ', 'Ẩm thực', 'Lịch sử'], travelFromHcm: '2 giờ bay', suggestedDays: '2–3 ngày',
      costs: costs(2800000, 900000, 800000, 200000),
      spots: [
        spot('Hồ Hoàn Kiếm', 'SIGHTSEEING', 'Hồ Gươm, tháp Rùa và cầu Thê Húc giữa lòng phố cổ.', 21.0287, 105.8524),
        spot('Văn Miếu – Quốc Tử Giám', 'CULTURE', 'Trường đại học đầu tiên của Việt Nam, xây năm 1070.', 21.0277, 105.8355),
        spot('Lăng Chủ tịch Hồ Chí Minh', 'CULTURE', 'Quảng trường Ba Đình, Phủ Chủ tịch và chùa Một Cột.', 21.0368, 105.8346),
        spot('Phố cổ Hà Nội', 'FOOD', 'Phở, bún chả, bánh cuốn và cà phê trứng trong 36 phố phường.', 21.0340, 105.8500),
      ],
    },
  ),
  P(
    { name: 'Hải Phòng', address: 'Hải Phòng, Việt Nam', latitude: 20.8449115, longitude: 106.6880841, description: 'Thành phố hoa phượng đỏ, cửa ngõ ra đảo Cát Bà' },
    {
      slug: 'hai-phong', province: 'Hải Phòng', region: 'NORTH', category: 'BEACH',
      bestMonths: [4, 5, 6, 7, 8], specialMonths: [5], specialNote: 'Hoa phượng đỏ rực khắp thành phố',
      avgTempByMonth: [17, 17, 20, 24, 28, 29, 29, 29, 28, 26, 22, 19],
      tags: ['Biển đảo', 'Hải sản', 'Vịnh Lan Hạ'], travelFromHcm: '2 giờ bay', suggestedDays: '2–3 ngày',
      costs: costs(2700000, 800000, 900000, 350000),
      spots: [
        spot('Đảo Cát Bà', 'SIGHTSEEING', 'Đảo lớn nhất vịnh Bắc Bộ với các bãi tắm Cát Cò.', 20.7270, 107.0480),
        spot('Vịnh Lan Hạ', 'SIGHTSEEING', 'Vịnh nhỏ nước xanh, chèo kayak giữa đảo đá vôi.', 20.7600, 107.1000),
        spot('Vườn quốc gia Cát Bà', 'TREKKING', 'Đường mòn lên đỉnh Ngự Lâm ngắm toàn cảnh đảo.', 20.8000, 107.0040),
        spot('Bánh đa cua Hải Phòng', 'FOOD', 'Bánh đa cua, nem cua bể và bánh mì que.', 20.8620, 106.6800),
      ],
    },
  ),
  P(
    { name: 'Lai Châu', address: 'Lai Châu, Việt Nam', latitude: 22.3964, longitude: 103.4582, description: 'Đèo Ô Quy Hồ và những đỉnh núi trên biển mây' },
    {
      slug: 'lai-chau', province: 'Lai Châu', region: 'NORTH', category: 'MOUNTAIN',
      bestMonths: [3, 4, 9, 10], specialMonths: [9, 10], specialNote: 'Lúa chín vàng trên ruộng bậc thang',
      avgTempByMonth: [13, 15, 19, 22, 23, 24, 24, 24, 23, 20, 17, 14],
      tags: ['Săn mây', 'Trekking', 'Đèo núi'], travelFromHcm: '2 giờ bay đến Hà Nội, 7 giờ đi xe', suggestedDays: '3 ngày',
      costs: costs(3300000, 600000, 700000, 200000),
      spots: [
        spot('Đèo Ô Quy Hồ', 'SIGHTSEEING', 'Một trong tứ đại đỉnh đèo, ngắm hoàng hôn trên dãy Hoàng Liên Sơn.', 22.3500, 103.7800),
        spot('Cầu kính Rồng Mây', 'SIGHTSEEING', 'Cầu kính treo trên vách núi độ cao hơn 2.000 m.', 22.3540, 103.7710),
        spot('Đỉnh Pu Ta Leng', 'TREKKING', 'Đỉnh núi cao thứ hai Việt Nam, mùa đỗ quyên nở tháng 3.', 22.4100, 103.6200),
        spot('Bản Sin Suối Hồ', 'CULTURE', 'Bản người Mông với homestay và rừng hoa lan.', 22.3700, 103.6000),
      ],
    },
  ),
  P(
    { name: 'Điện Biên', address: 'Điện Biên, Việt Nam', latitude: 21.3860, longitude: 103.0230, description: 'Chiến trường lịch sử Điện Biên Phủ giữa núi rừng Tây Bắc' },
    {
      slug: 'dien-bien', province: 'Điện Biên', region: 'NORTH', category: 'CULTURE',
      bestMonths: [2, 3, 9, 10], specialMonths: [3], specialNote: 'Hoa ban nở trắng núi rừng Tây Bắc',
      avgTempByMonth: [16, 18, 21, 24, 25, 26, 26, 26, 25, 23, 20, 17],
      tags: ['Lịch sử', 'Hoa ban', 'Tây Bắc'], travelFromHcm: '2 giờ bay đến Hà Nội, 1 giờ bay nối chuyến', suggestedDays: '2–3 ngày',
      costs: costs(3600000, 600000, 700000, 150000),
      spots: [
        spot('Đồi A1', 'CULTURE', 'Cứ điểm then chốt của chiến dịch Điện Biên Phủ năm 1954.', 21.3860, 103.0200),
        spot('Hầm Đờ Cát', 'CULTURE', 'Sở chỉ huy tập đoàn cứ điểm của quân Pháp.', 21.3920, 103.0110),
        spot('Bảo tàng Chiến thắng Điện Biên Phủ', 'CULTURE', 'Bức tranh panorama và hiện vật chiến dịch.', 21.3850, 103.0190),
        spot('Cánh đồng Mường Thanh', 'SIGHTSEEING', 'Cánh đồng lớn nhất Tây Bắc, đẹp mùa lúa chín.', 21.4000, 103.0000),
      ],
    },
  ),
  P(
    { name: 'Lạng Sơn', address: 'Lạng Sơn, Việt Nam', latitude: 21.8537, longitude: 106.7615, description: 'Núi Mẫu Sơn, động Tam Thanh và vịt quay mắc mật' },
    {
      slug: 'lang-son', province: 'Lạng Sơn', region: 'NORTH', category: 'MOUNTAIN',
      bestMonths: [9, 10, 11, 12, 1], specialMonths: [12, 1], specialNote: 'Mẫu Sơn lạnh giá, có năm có băng tuyết',
      avgTempByMonth: [13, 15, 18, 22, 26, 27, 28, 27, 26, 23, 19, 15],
      tags: ['Núi', 'Hang động', 'Đặc sản'], travelFromHcm: '2 giờ bay đến Hà Nội, 3 giờ đi xe', suggestedDays: '2 ngày',
      costs: costs(3000000, 500000, 700000, 150000),
      spots: [
        spot('Khu du lịch Mẫu Sơn', 'TREKKING', 'Núi cao hơn 1.500 m, mây phủ quanh năm.', 21.8580, 106.9470),
        spot('Động Tam Thanh', 'SIGHTSEEING', 'Hang động đá vôi giữa thành phố, có chùa trong động.', 21.8550, 106.7450),
        spot('Chợ Kỳ Lừa', 'FOOD', 'Vịt quay mắc mật, khâu nhục và phở chua xứ Lạng.', 21.8590, 106.7590),
      ],
    },
  ),
  P(
    { name: 'Cao Bằng', address: 'Cao Bằng, Việt Nam', latitude: 22.6657, longitude: 106.2570, description: 'Thác Bản Giốc hùng vĩ và non nước Pác Bó' },
    {
      slug: 'cao-bang', province: 'Cao Bằng', region: 'NORTH', category: 'MOUNTAIN',
      bestMonths: [9, 10, 11], specialMonths: [10, 11], specialNote: 'Thác đầy nước, hoa tam giác mạch nở',
      avgTempByMonth: [14, 16, 20, 24, 27, 28, 28, 28, 26, 23, 19, 15],
      tags: ['Thác nước', 'Hang động', 'Non nước'], travelFromHcm: '2 giờ bay đến Hà Nội, 6 giờ đi xe', suggestedDays: '3 ngày',
      costs: costs(3200000, 600000, 700000, 250000),
      spots: [
        spot('Thác Bản Giốc', 'SIGHTSEEING', 'Thác nước tự nhiên lớn nhất Đông Nam Á trên biên giới.', 22.8550, 106.7230),
        spot('Động Ngườm Ngao', 'SIGHTSEEING', 'Hang động nhũ đá dài gần thác Bản Giốc.', 22.8450, 106.7060),
        spot('Hồ Thang Hen', 'SIGHTSEEING', 'Chuỗi hồ trên núi đá, nước xanh ngọc.', 22.7640, 106.2620),
        spot('Khu di tích Pác Bó', 'CULTURE', 'Hang Cốc Bó và suối Lênin nơi Bác Hồ về nước năm 1941.', 22.9790, 106.0490),
      ],
    },
  ),
  P(
    { name: 'Thái Nguyên', address: 'Thái Nguyên, Việt Nam', latitude: 21.5942, longitude: 105.8482, description: 'Đồi chè Tân Cương, hồ Núi Cốc và hồ Ba Bể' },
    {
      slug: 'thai-nguyen', province: 'Thái Nguyên', region: 'NORTH', category: 'MOUNTAIN',
      bestMonths: [3, 4, 5, 9, 10, 11], specialMonths: [], specialNote: null,
      avgTempByMonth: [16, 17, 20, 24, 28, 29, 29, 29, 28, 25, 21, 18],
      tags: ['Đồi chè', 'Hồ', 'Thiên nhiên'], travelFromHcm: '2 giờ bay đến Hà Nội, 1 giờ 30 đi xe', suggestedDays: '2–3 ngày',
      costs: costs(2900000, 600000, 600000, 150000),
      spots: [
        spot('Hồ Núi Cốc', 'SIGHTSEEING', 'Hồ rộng gắn với truyền thuyết chàng Cốc nàng Công.', 21.6000, 105.6900),
        spot('Đồi chè Tân Cương', 'SIGHTSEEING', 'Vùng chè nổi tiếng, thử hái và sao chè cùng người dân.', 21.5750, 105.7650),
        spot('Hồ Ba Bể', 'SIGHTSEEING', 'Hồ nước ngọt tự nhiên lớn nhất Việt Nam, đi thuyền vào động Puông.', 22.4100, 105.6200),
        spot('ATK Định Hóa', 'CULTURE', 'Khu di tích an toàn khu thời kháng chiến chống Pháp.', 21.8900, 105.6400),
      ],
    },
  ),
  P(
    { name: 'Phú Thọ', address: 'Phú Thọ, Việt Nam', latitude: 21.3227, longitude: 105.4019, description: 'Đất Tổ Đền Hùng, thị trấn mây Tam Đảo và thung lũng Mai Châu' },
    {
      slug: 'phu-tho', province: 'Phú Thọ', region: 'NORTH', category: 'CULTURE',
      bestMonths: [3, 4, 9, 10], specialMonths: [4], specialNote: 'Giỗ Tổ Hùng Vương mùng 10 tháng 3 âm lịch',
      avgTempByMonth: T_DELTA,
      tags: ['Đền Hùng', 'Tam Đảo', 'Mai Châu'], travelFromHcm: '2 giờ bay đến Hà Nội, 1 giờ 30 đi xe', suggestedDays: '2–3 ngày',
      costs: costs(2900000, 700000, 700000, 150000),
      spots: [
        spot('Khu di tích Đền Hùng', 'CULTURE', 'Đền thờ các vua Hùng trên núi Nghĩa Lĩnh.', 21.3700, 105.3240),
        spot('Thị trấn Tam Đảo', 'SIGHTSEEING', 'Thị trấn trong mây, khí hậu mát quanh năm.', 21.4560, 105.6450),
        spot('Thác Bạc Tam Đảo', 'TREKKING', 'Thác nước cao giữa rừng, đi bộ từ thị trấn.', 21.4600, 105.6440),
        spot('Thung lũng Mai Châu', 'SIGHTSEEING', 'Bản Lác, nhà sàn người Thái giữa cánh đồng lúa.', 20.6630, 105.0800),
      ],
    },
  ),
  P(
    { name: 'Bắc Ninh', address: 'Bắc Ninh, Việt Nam', latitude: 21.1861, longitude: 106.0763, description: 'Quê hương quan họ với hội Lim và những ngôi chùa cổ' },
    {
      slug: 'bac-ninh', province: 'Bắc Ninh', region: 'NORTH', category: 'CULTURE',
      bestMonths: [1, 2, 3, 9, 10], specialMonths: [2], specialNote: 'Hội Lim, hát quan họ đầu xuân',
      avgTempByMonth: T_DELTA,
      tags: ['Quan họ', 'Chùa cổ', 'Lễ hội'], travelFromHcm: '2 giờ bay đến Hà Nội, 45 phút đi xe', suggestedDays: '1–2 ngày',
      costs: costs(2800000, 500000, 500000, 100000),
      spots: [
        spot('Chùa Dâu', 'CULTURE', 'Ngôi chùa cổ nhất Việt Nam, trung tâm Phật giáo Luy Lâu.', 21.0360, 106.0420),
        spot('Đồi Lim', 'CULTURE', 'Nơi diễn ra hội Lim, hát quan họ trên thuyền và dưới đình.', 21.1430, 106.0120),
        spot('Chùa Bút Tháp', 'CULTURE', 'Chùa cổ với tượng Quan Âm nghìn mắt nghìn tay.', 21.0880, 106.0670),
        spot('Làng Đình Bảng', 'FOOD', 'Đền Đô thờ tám vua Lý và bánh phu thê.', 21.1020, 105.9550),
      ],
    },
  ),
  P(
    { name: 'Hưng Yên', address: 'Hưng Yên, Việt Nam', latitude: 20.6464, longitude: 106.0511, description: 'Phố Hiến cổ kính, chùa Keo và vùng nhãn lồng' },
    {
      slug: 'hung-yen', province: 'Hưng Yên', region: 'NORTH', category: 'CULTURE',
      bestMonths: [7, 8, 9, 10], specialMonths: [7, 8], specialNote: 'Mùa nhãn lồng chín',
      avgTempByMonth: T_DELTA,
      tags: ['Phố Hiến', 'Chùa cổ', 'Làng quê'], travelFromHcm: '2 giờ bay đến Hà Nội, 1 giờ đi xe', suggestedDays: '1–2 ngày',
      costs: costs(2800000, 500000, 500000, 80000),
      spots: [
        spot('Phố Hiến', 'CULTURE', 'Thương cảng xưa "thứ nhất Kinh Kỳ, thứ nhì Phố Hiến".', 20.6550, 106.0560),
        spot('Chùa Keo', 'CULTURE', 'Chùa cổ với gác chuông gỗ ba tầng.', 20.3970, 106.3170),
        spot('Khu di tích Chử Đồng Tử', 'CULTURE', 'Đền thờ Chử Đồng Tử – Tiên Dung bên sông Hồng.', 20.8700, 105.9750),
        spot('Biển Đồng Châu', 'SIGHTSEEING', 'Bãi biển hoang sơ, rừng phi lao ven biển.', 20.3370, 106.5880),
      ],
    },
  ),
  P(
    { name: 'Thanh Hóa', address: 'Thanh Hóa, Việt Nam', latitude: 19.8067, longitude: 105.7852, description: 'Biển Sầm Sơn và di sản thế giới Thành nhà Hồ' },
    {
      slug: 'thanh-hoa', province: 'Thanh Hóa', region: 'CENTRAL', category: 'BEACH',
      bestMonths: [4, 5, 6, 7, 8], specialMonths: [], specialNote: null,
      avgTempByMonth: T_NORTH_CENTRAL,
      tags: ['Biển', 'Di sản', 'Hải sản'], travelFromHcm: '1 giờ 50 bay', suggestedDays: '2–3 ngày',
      costs: costs(2600000, 700000, 700000, 150000),
      spots: [
        spot('Biển Sầm Sơn', 'SIGHTSEEING', 'Bãi biển nổi tiếng miền Bắc, có hòn Trống Mái.', 19.7420, 105.9050),
        spot('Thành nhà Hồ', 'CULTURE', 'Thành đá thế kỷ 14, di sản văn hóa thế giới.', 20.0770, 105.6050),
        spot('Suối cá Cẩm Lương', 'SIGHTSEEING', 'Dòng suối với hàng nghìn con cá "thần".', 20.2380, 105.3720),
        spot('Nem chua Thanh Hóa', 'FOOD', 'Nem chua, chả tôm và bánh gai Tứ Trụ.', 19.8070, 105.7760),
      ],
    },
  ),
  P(
    { name: 'Nghệ An', address: 'Nghệ An, Việt Nam', latitude: 18.6796, longitude: 105.6813, description: 'Biển Cửa Lò, quê Bác ở Kim Liên và đảo chè Thanh Chương' },
    {
      slug: 'nghe-an', province: 'Nghệ An', region: 'CENTRAL', category: 'BEACH',
      bestMonths: [4, 5, 6, 7, 8], specialMonths: [6, 7], specialNote: 'Sen nở ở làng Kim Liên',
      avgTempByMonth: T_NORTH_CENTRAL,
      tags: ['Biển', 'Quê Bác', 'Ẩm thực'], travelFromHcm: '1 giờ 50 bay đến Vinh', suggestedDays: '2–3 ngày',
      costs: costs(2600000, 700000, 700000, 100000),
      spots: [
        spot('Biển Cửa Lò', 'SIGHTSEEING', 'Bãi biển cát mịn, nhiều hải sản tươi.', 18.8150, 105.7180),
        spot('Khu di tích Kim Liên', 'CULTURE', 'Làng Sen, Hoàng Trù – quê nội và quê ngoại của Bác Hồ.', 18.6990, 105.5520),
        spot('Đảo chè Thanh Chương', 'SIGHTSEEING', 'Những đồi chè xanh nổi giữa lòng hồ.', 18.7600, 105.3300),
        spot('Súp lươn xứ Nghệ', 'FOOD', 'Súp lươn, cháo lươn và bánh mướt TP Vinh.', 18.6730, 105.6920),
      ],
    },
  ),
  P(
    { name: 'Hà Tĩnh', address: 'Hà Tĩnh, Việt Nam', latitude: 18.3428, longitude: 105.9057, description: 'Biển Thiên Cầm yên ả và khu di tích Ngã ba Đồng Lộc' },
    {
      slug: 'ha-tinh', province: 'Hà Tĩnh', region: 'CENTRAL', category: 'BEACH',
      bestMonths: [4, 5, 6, 7, 8], specialMonths: [], specialNote: null,
      avgTempByMonth: T_NORTH_CENTRAL,
      tags: ['Biển', 'Lịch sử', 'Yên bình'], travelFromHcm: '1 giờ 50 bay đến Vinh, 1 giờ đi xe', suggestedDays: '2 ngày',
      costs: costs(2700000, 600000, 600000, 100000),
      spots: [
        spot('Biển Thiên Cầm', 'SIGHTSEEING', 'Bãi biển hình cánh cung, sóng êm, ít đông đúc.', 18.2550, 106.1050),
        spot('Ngã ba Đồng Lộc', 'CULTURE', 'Khu di tích tưởng niệm mười cô gái thanh niên xung phong.', 18.4570, 105.6260),
        spot('Chùa Hương Tích', 'CULTURE', 'Chùa trên núi Hồng Lĩnh, "Hoan Châu đệ nhất danh lam".', 18.3680, 105.9940),
      ],
    },
  ),
  P(
    { name: 'Quảng Trị', address: 'Quảng Trị, Việt Nam', latitude: 17.4689, longitude: 106.6223, description: 'Phong Nha – Kẻ Bàng, Thành cổ Quảng Trị và biển Nhật Lệ' },
    {
      slug: 'quang-tri', province: 'Quảng Trị', region: 'CENTRAL', category: 'MOUNTAIN',
      bestMonths: [3, 4, 5, 6, 7, 8], specialMonths: [], specialNote: null,
      avgTempByMonth: [19, 20, 23, 26, 29, 30, 30, 29, 27, 25, 22, 20],
      tags: ['Hang động', 'Lịch sử', 'Biển'], travelFromHcm: '1 giờ 30 bay đến Đồng Hới', suggestedDays: '3 ngày',
      costs: costs(2800000, 800000, 700000, 600000),
      spots: [
        spot('Động Phong Nha', 'SIGHTSEEING', 'Đi thuyền trên sông ngầm vào động, di sản thiên nhiên thế giới.', 17.5820, 106.2830),
        spot('Động Thiên Đường', 'TREKKING', 'Hang khô dài hơn 30 km với nhũ đá kỳ ảo.', 17.5180, 106.2230),
        spot('Thành cổ Quảng Trị', 'CULTURE', 'Di tích 81 ngày đêm năm 1972.', 16.7530, 107.1900),
        spot('Biển Nhật Lệ', 'SIGHTSEEING', 'Bãi biển ngay thành phố Đồng Hới.', 17.4900, 106.6250),
      ],
    },
  ),
  P(
    { name: 'Quảng Ngãi', address: 'Quảng Ngãi, Việt Nam', latitude: 15.1214, longitude: 108.8044, description: 'Đảo Lý Sơn với cổng Tò Vò và cánh đồng tỏi' },
    {
      slug: 'quang-ngai', province: 'Quảng Ngãi', region: 'CENTRAL', category: 'BEACH',
      bestMonths: [3, 4, 5, 6, 7, 8], specialMonths: [], specialNote: null,
      avgTempByMonth: [21, 22, 24, 26, 28, 29, 29, 29, 27, 25, 23, 21],
      tags: ['Biển đảo', 'Lý Sơn', 'Hải sản'], travelFromHcm: '1 giờ 20 bay đến Chu Lai', suggestedDays: '3 ngày',
      costs: costs(2400000, 700000, 700000, 200000),
      spots: [
        spot('Đảo Lý Sơn', 'SIGHTSEEING', 'Đảo núi lửa với ruộng tỏi và nước biển trong vắt.', 15.3800, 109.1200),
        spot('Cổng Tò Vò', 'SIGHTSEEING', 'Vòm đá tự nhiên, điểm ngắm hoàng hôn trên đảo Lý Sơn.', 15.3830, 109.0980),
        spot('Biển Mỹ Khê Quảng Ngãi', 'SIGHTSEEING', 'Bãi biển dài, rặng phi lao xanh mát.', 15.1820, 108.8890),
        spot('Nhà rông Kon Klor', 'CULTURE', 'Nhà rông Ba Na cao nhất bên sông Đăk Bla (Kon Tum cũ).', 14.3470, 108.0110),
      ],
    },
  ),
  P(
    { name: 'Đắk Lắk', address: 'Đắk Lắk, Việt Nam', latitude: 12.6667, longitude: 108.0500, description: 'Thủ phủ cà phê Buôn Ma Thuột và Gành Đá Đĩa' },
    {
      slug: 'dak-lak', province: 'Đắk Lắk', region: 'HIGHLANDS', category: 'MOUNTAIN',
      bestMonths: [11, 12, 1, 2, 3, 4], specialMonths: [3], specialNote: 'Lễ hội cà phê Buôn Ma Thuột',
      avgTempByMonth: [21, 23, 25, 26, 26, 25, 24, 24, 24, 23, 22, 21],
      tags: ['Cà phê', 'Thác nước', 'Biển'], travelFromHcm: '1 giờ bay đến Buôn Ma Thuột', suggestedDays: '3 ngày',
      costs: costs(1800000, 700000, 700000, 250000),
      spots: [
        spot('Hồ Lắk', 'SIGHTSEEING', 'Hồ tự nhiên lớn, cưỡi voi và chèo thuyền độc mộc.', 12.4160, 108.1820),
        spot('Thác Dray Nur', 'TREKKING', 'Thác nước hùng vĩ trên sông Sêrêpốk.', 12.5370, 107.8870),
        spot('Bảo tàng Thế giới Cà phê', 'CULTURE', 'Bảo tàng kiến trúc nhà dài, kể chuyện cà phê.', 12.6900, 108.0510),
        spot('Gành Đá Đĩa', 'SIGHTSEEING', 'Bãi đá bazan hình lục giác bên biển (Phú Yên cũ).', 13.3650, 109.2870),
      ],
    },
  ),
  P(
    { name: 'Đồng Nai', address: 'Đồng Nai, Việt Nam', latitude: 10.9574, longitude: 106.8427, description: 'Vườn quốc gia Cát Tiên và thác Giang Điền gần Sài Gòn' },
    {
      slug: 'dong-nai', province: 'Đồng Nai', region: 'SOUTH', category: 'MOUNTAIN',
      bestMonths: [12, 1, 2, 3, 4], specialMonths: [], specialNote: null,
      avgTempByMonth: T_SOUTH,
      tags: ['Rừng', 'Cuối tuần', 'Thiên nhiên'], travelFromHcm: '1 giờ đi xe (Cát Tiên khoảng 4 giờ)', suggestedDays: '2 ngày',
      costs: costs(300000, 600000, 600000, 250000),
      spots: [
        spot('Vườn quốc gia Cát Tiên', 'TREKKING', 'Rừng nguyên sinh, đạp xe và ngắm thú đêm.', 11.4250, 107.4300),
        spot('Thác Giang Điền', 'SIGHTSEEING', 'Thác nước và khu dã ngoại cuối tuần.', 10.9350, 106.9900),
        spot('Văn miếu Trấn Biên', 'CULTURE', 'Văn miếu đầu tiên ở Nam Bộ, xây năm 1715.', 10.9460, 106.8210),
        spot('Hồ Trị An', 'SIGHTSEEING', 'Hồ thủy điện rộng, cắm trại và câu cá.', 11.1100, 107.0400),
      ],
    },
  ),
  P(
    { name: 'Tây Ninh', address: 'Tây Ninh, Việt Nam', latitude: 11.3100, longitude: 106.0983, description: 'Núi Bà Đen, Tòa Thánh Cao Đài và bánh tráng phơi sương' },
    {
      slug: 'tay-ninh', province: 'Tây Ninh', region: 'SOUTH', category: 'MOUNTAIN',
      bestMonths: [12, 1, 2, 3, 4], specialMonths: [2], specialNote: 'Hội xuân núi Bà Đen',
      avgTempByMonth: T_SOUTH,
      tags: ['Núi', 'Tâm linh', 'Cuối tuần'], travelFromHcm: '2 giờ đi xe', suggestedDays: '1–2 ngày',
      costs: costs(300000, 500000, 500000, 400000),
      spots: [
        spot('Núi Bà Đen', 'TREKKING', '"Nóc nhà Nam Bộ", đi cáp treo hoặc leo núi.', 11.3750, 106.1730),
        spot('Tòa Thánh Cao Đài', 'CULTURE', 'Thánh thất trung ương đạo Cao Đài, kiến trúc độc đáo.', 11.3020, 106.1350),
        spot('Hồ Dầu Tiếng', 'SIGHTSEEING', 'Hồ thủy lợi lớn, ngắm hoàng hôn và cắm trại.', 11.3450, 106.3000),
        spot('Bánh tráng phơi sương Trảng Bàng', 'FOOD', 'Bánh tráng cuốn thịt luộc và rau rừng.', 11.0310, 106.3600),
      ],
    },
  ),
  P(
    { name: 'Cần Thơ', address: 'Cần Thơ, Việt Nam', latitude: 10.0451618, longitude: 105.7468535, description: 'Thủ phủ miền Tây với chợ nổi Cái Răng và bến Ninh Kiều' },
    {
      slug: 'can-tho', province: 'Cần Thơ', region: 'SOUTH', category: 'CULTURE',
      bestMonths: [9, 10, 11, 12, 1, 2], specialMonths: [9, 10, 11], specialNote: 'Mùa nước nổi miền Tây',
      avgTempByMonth: T_SOUTH,
      tags: ['Chợ nổi', 'Miệt vườn', 'Ẩm thực'], travelFromHcm: '3 giờ 30 đi xe', suggestedDays: '2 ngày',
      costs: costs(400000, 600000, 600000, 150000),
      spots: [
        spot('Chợ nổi Cái Răng', 'CULTURE', 'Chợ trên sông họp từ tờ mờ sáng, ăn hủ tiếu trên ghe.', 10.0000, 105.7470),
        spot('Bến Ninh Kiều', 'SIGHTSEEING', 'Bến sông và cầu đi bộ lung linh về đêm.', 10.0340, 105.7880),
        spot('Nhà cổ Bình Thủy', 'CULTURE', 'Nhà cổ hơn 150 năm kết hợp kiến trúc Á – Âu.', 10.0700, 105.7500),
        spot('Lẩu mắm miền Tây', 'FOOD', 'Lẩu mắm, bánh xèo và bánh cống Sóc Trăng.', 10.0300, 105.7800),
      ],
    },
  ),
  P(
    { name: 'Vĩnh Long', address: 'Vĩnh Long, Việt Nam', latitude: 10.2537, longitude: 105.9722, description: 'Miệt vườn sông nước, cồn Phụng xứ dừa và ao Bà Om' },
    {
      slug: 'vinh-long', province: 'Vĩnh Long', region: 'SOUTH', category: 'CULTURE',
      bestMonths: [12, 1, 2, 3, 4, 5, 6, 7], specialMonths: [5, 6, 7], specialNote: 'Mùa trái cây miệt vườn',
      avgTempByMonth: T_SOUTH,
      tags: ['Miệt vườn', 'Sông nước', 'Trái cây'], travelFromHcm: '2 giờ 30 đi xe', suggestedDays: '2 ngày',
      costs: costs(350000, 500000, 500000, 150000),
      spots: [
        spot('Cù lao An Bình', 'SIGHTSEEING', 'Vườn trái cây, homestay và đạp xe đường làng.', 10.2700, 105.9800),
        spot('Văn Thánh Miếu Vĩnh Long', 'CULTURE', 'Văn miếu cổ bên bờ sông Long Hồ.', 10.2400, 105.9800),
        spot('Cồn Phụng', 'SIGHTSEEING', 'Cồn giữa sông Tiền, kẹo dừa và đờn ca tài tử (Bến Tre cũ).', 10.3370, 106.3410),
        spot('Ao Bà Om', 'CULTURE', 'Ao cổ với hàng cây dầu rễ nổi, cạnh chùa Âng Khmer (Trà Vinh cũ).', 9.9200, 106.3150),
      ],
    },
  ),
  P(
    { name: 'Đồng Tháp', address: 'Đồng Tháp, Việt Nam', latitude: 10.4600, longitude: 105.6330, description: 'Đất sen hồng, vườn quốc gia Tràm Chim và làng hoa Sa Đéc' },
    {
      slug: 'dong-thap', province: 'Đồng Tháp', region: 'SOUTH', category: 'CULTURE',
      bestMonths: [8, 9, 10, 11, 12], specialMonths: [9, 10, 11], specialNote: 'Mùa nước nổi, sen và sếu đầu đỏ',
      avgTempByMonth: T_SOUTH,
      tags: ['Đất sen hồng', 'Sông nước', 'Làng hoa'], travelFromHcm: '3 giờ đi xe', suggestedDays: '2 ngày',
      costs: costs(400000, 500000, 500000, 200000),
      spots: [
        spot('Vườn quốc gia Tràm Chim', 'SIGHTSEEING', 'Rừng tràm, đồng sen và sân chim Đồng Tháp Mười.', 10.7120, 105.5200),
        spot('Làng hoa Sa Đéc', 'SIGHTSEEING', 'Làng hoa trăm năm, rực rỡ nhất dịp Tết.', 10.3010, 105.7600),
        spot('Nhà cổ Huỳnh Thủy Lê', 'CULTURE', 'Ngôi nhà gắn với tiểu thuyết "Người tình".', 10.2930, 105.7640),
        spot('Chùa Vĩnh Tràng', 'CULTURE', 'Ngôi chùa kiến trúc Á – Âu ở Mỹ Tho (Tiền Giang cũ).', 10.3590, 106.3800),
      ],
    },
  ),
  P(
    { name: 'Cà Mau', address: 'Cà Mau, Việt Nam', latitude: 9.1769, longitude: 105.1524, description: 'Đất Mũi cực Nam, rừng U Minh và cua Cà Mau' },
    {
      slug: 'ca-mau', province: 'Cà Mau', region: 'SOUTH', category: 'BEACH',
      bestMonths: [12, 1, 2, 3, 4], specialMonths: [], specialNote: null,
      avgTempByMonth: T_SOUTH,
      tags: ['Đất Mũi', 'Rừng ngập mặn', 'Hải sản'], travelFromHcm: '1 giờ bay', suggestedDays: '2–3 ngày',
      costs: costs(1500000, 500000, 600000, 200000),
      spots: [
        spot('Mũi Cà Mau', 'SIGHTSEEING', 'Điểm cực Nam Tổ quốc, cột mốc tọa độ và rừng đước.', 8.6150, 104.7220),
        spot('Rừng U Minh Hạ', 'TREKKING', 'Rừng tràm ngập nước, đi xuồng và ăn ong mật.', 9.2000, 104.9500),
        spot('Nhà Công tử Bạc Liêu', 'CULTURE', 'Dinh thự của công tử Bạc Liêu (Bạc Liêu cũ).', 9.2850, 105.7240),
        spot('Cua Cà Mau', 'FOOD', 'Cua gạch, ba khía và lẩu mắm U Minh.', 9.1770, 105.1520),
      ],
    },
  ),
];

export const provinceDestinationBases = provinceDestinations.map((p) => p.base);
export const provinceDestinationDetails = provinceDestinations.map((p) => p.detail);
