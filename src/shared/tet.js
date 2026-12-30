// Việc đầu xuân: hái lộc, gieo quẻ, xem bói, xin chữ, thả hoa đăng. Luật + nội dung, dùng chung client và server.
import { seeded } from './quests.js';

export const TET_KINDS = ['loc', 'que', 'boi', 'chu', 'den'];
export const TET_MERIT = { que: 3, boi: 2, chu: 2, den: 3 }; // lần đầu mỗi ngày, tính vào giới hạn ngày
export const TET_WAIT = { loc: 1500, que: 5000, boi: 2000, duyen: 8000, chu: 5000, den: 45_000, khoe: 8000 };
export const LANTERN_MAX = 30;
export const LANTERN_MS = 15 * 60_000;
export const WISH_LEN = 60;

// ───────────────────────── Hái lộc: mỗi ngày một bao ─────────────────────────
// w = độ dễ gặp; merit không tính vào giới hạn ngày
export const LOC = [
  { t: 'An khang', d: 'Nhà yên cửa ấm, người thân mạnh khỏe.', merit: 8, w: 18 },
  { t: 'Bình an', d: 'Đi đâu cũng thuận, về đâu cũng vui.', merit: 8, w: 18 },
  { t: 'Vạn sự như ý', d: 'Điều đang mong sẽ tới, không vội cũng không muộn.', merit: 16, w: 14 },
  { t: 'Sức khỏe dồi dào', d: 'Ăn ngon ngủ yên, sáng dậy thấy nhẹ người.', merit: 16, w: 14 },
  { t: 'Học hành tấn tới', d: 'Đọc đâu nhớ đó, thi đâu đậu đó.', merit: 18, w: 10 },
  { t: 'Gia đạo thuận hòa', d: 'Bữa cơm đông đủ, chuyện cũ bỏ qua.', merit: 18, w: 10 },
  { t: 'Tình duyên như ý', d: 'Người cần gặp đang trên đường tới.', merit: 26, w: 7 },
  { t: 'Tấn tài tấn lộc', d: 'Tiền vào như nước, tiền ra có chừng.', merit: 28, w: 5 },
  { t: 'Phúc lộc song toàn', d: 'Lộc lớn đầu xuân. Nhớ chia cho người bên cạnh.', merit: 68, w: 3 },
  { t: 'Đại cát đại lợi', d: 'Bao lộc đẹp nhất trên cây hôm nay.', merit: 88, w: 1 },
];
export function pickLoc(rand = Math.random) {
  let r = rand() * LOC.reduce((n, l) => n + l.w, 0);
  for (let i = 0; i < LOC.length; i++) if ((r -= LOC[i].w) < 0) return i;
  return 0;
}

// ───────────────────────── Gieo quẻ: 3 đồng xu × 6 lần = một quẻ Dịch ─────────────────────────
// Mỗi xu: ngửa = 3, sấp = 2. Tổng 6 = âm động, 7 = dương, 8 = âm, 9 = dương động. Hào đầu tiên nằm dưới cùng.
export const tossCoins = (rand = Math.random) => [0, 0, 0].map(() => (rand() < 0.5 ? 2 : 3));
export const castLines = (rand = Math.random) => Array.from({ length: 6 }, () => tossCoins(rand));
export const sumOf = (coins) => coins[0] + coins[1] + coins[2];
export const isYang = (sum) => sum % 2 === 1;
export const isMoving = (sum) => sum === 6 || sum === 9;

// Tám quái, hào dưới trước. Tên quẻ ghép "ngoại quái (trên) – nội quái (dưới)", nên hình quẻ suy ra được từ tên.
const TRIGRAMS = {
  Thiên: '111', Trạch: '110', Hỏa: '101', Lôi: '100', Phong: '011', Thủy: '010', Sơn: '001', Địa: '000',
  Càn: '111', Đoài: '110', Ly: '101', Chấn: '100', Tốn: '011', Khảm: '010', Cấn: '001', Khôn: '000',
};
export const TIERS = ['Nên thận trọng', 'Bình hòa', 'Cát', 'Đại cát'];

// [tên, bậc (chỉ số trong TIERS), ý quẻ, lời khuyên], theo thứ tự quẻ Dịch 1..64
export const QUE = [
  ['Thuần Càn', 3, 'Trời cao vận động không nghỉ, sức đang mạnh.', 'Cứ bền bỉ mà làm, việc lớn sẽ thành.'],
  ['Thuần Khôn', 2, 'Đất dày chở được muôn vật.', 'Nhẹ nhàng, nhẫn nại thì được người giúp.'],
  ['Thủy Lôi Truân', 0, 'Mầm non mới nhú, còn vướng đất đá.', 'Khởi đầu khó là thường. Đi từng bước nhỏ.'],
  ['Sơn Thủy Mông', 1, 'Suối nhỏ dưới chân núi, chưa rõ lối ra.', 'Chưa biết thì hỏi, học thêm rồi hãy quyết.'],
  ['Thủy Thiên Nhu', 2, 'Mây đã tụ trên trời, mưa sắp tới.', 'Chờ đúng lúc, cứ ăn ngủ cho khỏe.'],
  ['Thiên Thủy Tụng', 0, 'Trời một hướng, nước một nẻo, dễ tranh cãi.', 'Nhường một câu, được yên cả ngày.'],
  ['Địa Thủy Sư', 1, 'Nước ẩn trong đất như quân trong dân.', 'Việc đông người cần kỷ luật và người dẫn đường.'],
  ['Thủy Địa Tỷ', 2, 'Nước thấm vào đất, gần gũi thân thiết.', 'Kết bạn, hợp sức lúc này rất tốt.'],
  ['Phong Thiên Tiểu Súc', 1, 'Gió thổi trên trời, mây dày mà chưa mưa.', 'Tích góp chút một, chưa phải lúc bung sức.'],
  ['Thiên Trạch Lý', 1, 'Bước trên đuôi cọp mà cọp không cắn.', 'Lễ phép, cẩn thận thì qua được chỗ khó.'],
  ['Địa Thiên Thái', 3, 'Trời đất giao hòa, muôn vật hanh thông.', 'Vận tốt đang tới. Mở lòng và bắt tay vào việc.'],
  ['Thiên Địa Bĩ', 0, 'Trên dưới chưa thông, việc hay bị nghẽn.', 'Giữ mình, đợi qua cơn. Hết bĩ sẽ tới thái.'],
  ['Thiên Hỏa Đồng Nhân', 3, 'Lửa sáng dưới trời, lòng người cùng hướng.', 'Rủ bạn làm chung, càng đông càng thuận.'],
  ['Hỏa Thiên Đại Hữu', 3, 'Mặt trời trên cao soi khắp chốn, được mùa lớn.', 'Có nhiều thì chia bớt, lộc sẽ bền.'],
  ['Địa Sơn Khiêm', 3, 'Núi cao chịu ở dưới đất.', 'Khiêm nhường đi đâu cũng có người quý.'],
  ['Lôi Địa Dự', 2, 'Sấm động trên đất, muôn vật vui theo.', 'Niềm vui tới. Vui vừa đủ, vẫn nhớ việc.'],
  ['Trạch Lôi Tùy', 2, 'Sấm nghỉ dưới đầm, thuận theo thời tiết.', 'Linh hoạt theo hoàn cảnh sẽ dễ đi hơn.'],
  ['Sơn Phong Cổ', 1, 'Gió quẩn chân núi, việc cũ cần sửa.', 'Dọn lại chuyện tồn đọng, xong rồi rất nhẹ.'],
  ['Địa Trạch Lâm', 3, 'Đất kề bên đầm, vận lành đang tiến gần.', 'Cơ hội sát bên, chủ động bước tới.'],
  ['Phong Địa Quán', 1, 'Gió đi khắp mặt đất, đứng cao mà nhìn.', 'Quan sát kỹ trước, nói sau.'],
  ['Hỏa Lôi Phệ Hạp', 1, 'Sấm chớp cùng tới, cắn đứt vật cản.', 'Có vướng mắc thì gỡ dứt khoát, đừng né.'],
  ['Sơn Hỏa Bí', 2, 'Lửa dưới núi soi cảnh đẹp thêm.', 'Chăm chút vẻ ngoài, nhưng giữ lòng thật.'],
  ['Sơn Địa Bác', 0, 'Núi mòn dần xuống đất.', 'Đừng khởi sự lớn, lo giữ cái gốc trước.'],
  ['Địa Lôi Phục', 2, 'Sấm nằm trong đất, một hào dương trở lại.', 'Điều tốt quay về. Bắt đầu lại rất hợp.'],
  ['Thiên Lôi Vô Vọng', 1, 'Sấm dưới trời, mọi vật đúng theo tự nhiên.', 'Làm thật lòng, đừng mong lối tắt.'],
  ['Sơn Thiên Đại Súc', 3, 'Trời chứa trong núi, sức đã tích đủ.', 'Học nhiều, chuẩn bị kỹ, ra ngoài sẽ gặp may.'],
  ['Sơn Lôi Di', 1, 'Như miệng ăn cơm, nuôi thân nuôi tâm.', 'Cẩn thận lời nói, chừng mực miếng ăn.'],
  ['Trạch Phong Đại Quá', 0, 'Cột cong vì mái quá nặng.', 'Đang ôm nhiều việc quá. Bỏ bớt một việc.'],
  ['Thuần Khảm', 0, 'Nước chồng nước, hiểm nối hiểm.', 'Giữ lòng tin và bình tĩnh thì sẽ qua.'],
  ['Thuần Ly', 2, 'Lửa nối lửa, sáng rực rỡ.', 'Tỏa sáng được, nhớ dựa vào điều đúng.'],
  ['Trạch Sơn Hàm', 3, 'Đầm trên núi, hai bên cảm nhau.', 'Tình cảm nở hoa. Hãy nói thật lòng mình.'],
  ['Lôi Phong Hằng', 2, 'Sấm gió đi cùng nhau, bền lâu.', 'Giữ nhịp đều đặn, đừng đổi hướng vội.'],
  ['Thiên Sơn Độn', 1, 'Núi vươn lên thì trời lùi xa.', 'Lùi một bước đúng lúc cũng là khôn.'],
  ['Lôi Thiên Đại Tráng', 2, 'Sấm vang trên trời, sức rất lớn.', 'Mạnh thì càng nên mềm mỏng.'],
  ['Hỏa Địa Tấn', 3, 'Mặt trời lên khỏi mặt đất.', 'Tiến bước thuận lợi, sẽ có người ghi nhận.'],
  ['Địa Hỏa Minh Di', 0, 'Mặt trời lặn vào lòng đất.', 'Giấu bớt tài, giữ sáng bên trong.'],
  ['Phong Hỏa Gia Nhân', 2, 'Gió sinh từ bếp lửa trong nhà.', 'Về với gia đình, nhà yên thì việc yên.'],
  ['Hỏa Trạch Khuê', 0, 'Lửa bốc lên, nước chảy xuống, hai lòng.', 'Khác ý nhau cũng được, làm việc nhỏ trước.'],
  ['Thủy Sơn Kiển', 0, 'Nước trên núi, đường khó đi.', 'Dừng lại xem mình, tìm người giúp.'],
  ['Lôi Thủy Giải', 2, 'Sấm mưa qua rồi, trời quang trở lại.', 'Chuyện rối đang được gỡ. Hãy tha thứ.'],
  ['Sơn Trạch Tổn', 1, 'Bớt dưới đầm để thêm cho núi.', 'Chịu thiệt một chút, sau được nhiều hơn.'],
  ['Phong Lôi Ích', 3, 'Gió sấm giúp nhau thêm mạnh.', 'Thời được thêm. Đi xa, làm lớn đều lợi.'],
  ['Trạch Thiên Quải', 1, 'Nước đầm dâng tới trời, phải quyết.', 'Dứt khoát nhưng nói năng ôn hòa.'],
  ['Thiên Phong Cấu', 1, 'Gió dưới trời, cuộc gặp bất ngờ.', 'Gặp người mới, vui mà vẫn nên tỉnh táo.'],
  ['Trạch Địa Tụy', 2, 'Nước đầm tụ trên đất, người sum họp.', 'Hội họp, đoàn tụ đều tốt.'],
  ['Địa Phong Thăng', 3, 'Cây mọc trong đất, cao dần từng ngày.', 'Cứ đều tay, sẽ lên cao lúc nào không hay.'],
  ['Trạch Thủy Khốn', 0, 'Đầm cạn nước, sức đang mỏi.', 'Nghỉ ngơi. Ít nói, giữ chí thì sẽ thoát.'],
  ['Thủy Phong Tỉnh', 1, 'Giếng nước trong, ai múc cũng được.', 'Chăm cái gốc của mình, giúp người không cạn.'],
  ['Trạch Hỏa Cách', 2, 'Nước lửa gặp nhau, thay cũ đổi mới.', 'Đúng lúc để thay đổi, chuẩn bị rồi hãy làm.'],
  ['Hỏa Phong Đỉnh', 3, 'Vạc lớn trên lửa, nấu món ngon đãi người.', 'Việc đang chín tới, vị thế vững vàng.'],
  ['Thuần Chấn', 1, 'Sấm nối sấm, giật mình rồi lại cười.', 'Tin bất ngờ thôi. Bình tĩnh là ổn.'],
  ['Thuần Cấn', 1, 'Núi liền núi, đứng yên.', 'Dừng đúng chỗ. Hôm nay hợp để tĩnh tâm.'],
  ['Phong Sơn Tiệm', 2, 'Cây trên núi lớn chậm mà chắc.', 'Đi tuần tự, chuyện cưới hỏi rất tốt.'],
  ['Lôi Trạch Quy Muội', 0, 'Sấm động mặt đầm, vội vàng dễ lệch.', 'Đừng quyết theo cảm hứng, nghĩ đường dài.'],
  ['Lôi Hỏa Phong', 3, 'Sấm chớp cùng tới, đầy đặn sung túc.', 'Đang lúc rực rỡ, hãy tận dụng ban ngày.'],
  ['Hỏa Sơn Lữ', 1, 'Lửa cháy trên núi, như khách đi đường.', 'Đi xa thì nhún nhường, gọn nhẹ.'],
  ['Thuần Tốn', 1, 'Gió nối gió, len vào mọi ngách.', 'Mềm mỏng, nói khéo sẽ được việc.'],
  ['Thuần Đoài', 2, 'Hai đầm liền nhau, vui vẻ chuyện trò.', 'Gặp bạn bè, cười nhiều là có lộc.'],
  ['Phong Thủy Hoán', 2, 'Gió thổi trên nước, băng tan.', 'Hiểu lầm được gỡ, lòng người lại gần.'],
  ['Thủy Trạch Tiết', 1, 'Đầm chứa nước có bờ có mức.', 'Chi tiêu, ăn uống có chừng thì yên.'],
  ['Phong Trạch Trung Phu', 3, 'Gió trên đầm, lòng tin từ bên trong.', 'Thành thật thì chuyện khó cũng qua sông.'],
  ['Lôi Sơn Tiểu Quá', 1, 'Chim bay để lại tiếng, nên thấp chẳng nên cao.', 'Việc nhỏ thì thuận, việc lớn hãy chờ.'],
  ['Thủy Hỏa Ký Tế', 2, 'Nước trên lửa, cơm đã chín.', 'Việc đã xong. Giữ gìn, đừng chủ quan.'],
  ['Hỏa Thủy Vị Tế', 1, 'Sắp qua sông mà chưa tới bờ.', 'Còn một bước nữa thôi, cẩn thận đoạn cuối.'],
].map(([name, tier, mean, tip], i) => {
  const [a, b] = name.split(' ');
  return { no: i + 1, name, tier, mean, tip, bits: a === 'Thuần' ? TRIGRAMS[b].repeat(2) : TRIGRAMS[b] + TRIGRAMS[a] };
});
const byBits = new Map(QUE.map((q) => [q.bits, q]));

/** Từ 6 tổng (dưới lên) → quẻ chủ và quẻ biến (null nếu không có hào động) */
export function readQue(sums) {
  const main = byBits.get(sums.map((s) => (isYang(s) ? '1' : '0')).join(''));
  const moved = sums.some(isMoving) ? byBits.get(sums.map((s) => (isYang(s) !== isMoving(s) ? '1' : '0')).join('')) : null;
  return { main, moved };
}

// ───────────────────────── Xem bói: theo con giáp và điều muốn hỏi ─────────────────────────
export const GIAP = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
export const GIAP_ICON = ['🐭', '🐃', '🐯', '🐱', '🐲', '🐍', '🐴', '🐐', '🐵', '🐔', '🐶', '🐷'];
const GIAP_SAY = [
  'nhanh trí, lo xa', 'chăm chỉ, chịu khó', 'gan dạ, thẳng tính', 'khéo léo, hiền lành', 'chí lớn, hào sảng', 'sâu sắc, kín đáo',
  'phóng khoáng, thích đi', 'dịu dàng, thương người', 'lanh lợi, vui tính', 'chỉn chu, đúng giờ', 'trung thành, tốt bụng', 'thật thà, có lộc ăn',
];
export const TOPICS = {
  tinh: { name: 'Tình duyên', lines: [
    'Có người để ý bạn mà chưa dám nói. Để ý ai hay trả lời tin nhắn của bạn nhanh nhất.',
    'Duyên mới tới từ một cuộc trò chuyện tình cờ, có khi ngay trong phòng này.',
    'Người cũ nhớ, người mới chờ. Chọn người làm bạn cười.',
    'Tình cảm đang êm. Một lời hỏi thăm sẽ ấm hơn mười món quà.',
    'Sao tình duyên sáng dần từ rằm. Chưa có đôi cũng đừng vội.',
    'Hai bên cùng ngại. Bạn mở lời trước thì thành.',
    'Giận nhau chuyện nhỏ thôi, tối nay làm hòa là đẹp.',
    'Năm nay đào hoa, cẩn thận rung động hơi nhiều.'] },
  tien: { name: 'Tiền tài', lines: [
    'Lộc nhỏ tới đều. Góp lại cuối năm thành món lớn.',
    'Có khoản tưởng mất nay quay về.',
    'Tiền vào cửa trước, đồ ăn vặt mang ra cửa sau. Giữ bớt nhé.',
    'Quý nhân chỉ cho một mối làm ăn, nghe kỹ rồi hãy quyết.',
    'Tháng này nên giữ, tháng sau hãy mua món đang thích.',
    'Tay nghề của bạn chính là cây tiền, chăm tưới sẽ ra lộc.',
    'Đừng cho vay lúc đang vui, vui xong hay quên.',
    'Có lộc ăn uống, người mời nhiều hơn mình trả.'] },
  hoc: { name: 'Học hành', lines: [
    'Đầu óc đang sáng, học buổi sớm vào nhanh nhất.',
    'Có một phần bạn cứ né, học nó trước là qua hết.',
    'Thi cử thuận, nhớ ngủ đủ và mang đủ bút.',
    'Tìm được bạn học hợp, tiến nhanh gấp đôi.',
    'Ngoại ngữ lên tay nếu ngày nào cũng nói vài câu.',
    'Điểm số tới sau, thói quen tới trước. Cứ đều.',
    'Bớt lướt điện thoại nửa giờ, sao Văn Khúc sẽ chiếu.',
    'Thầy cô đang để ý chỗ bạn cố gắng, đừng bỏ dở.'] },
  viec: { name: 'Công việc', lines: [
    'Có người đang nói tốt về bạn ở nơi bạn không biết.',
    'Việc bế tắc sẽ thông sau một cuộc gọi.',
    'Cơ hội mới tới trong lúc bận nhất, chừa sẵn một chỗ.',
    'Làm xong việc nhỏ đang treo, vận sẽ mở.',
    'Hợp làm chung với người trầm tính.',
    'Ý tưởng hay tới lúc đi bộ. Nhớ ghi lại.',
    'Được giao việc khó nghĩa là được tin.',
    'Đừng nhận hết việc của người khác, sao Mệt đang rình.'] },
  khoe: { name: 'Sức khỏe', lines: [
    'Khí sắc tốt, chỉ thiếu ngủ.',
    'Vai gáy than thở rồi đó, đứng dậy vươn vai một cái.',
    'Uống thêm nước, bớt một ly ngọt là khỏe.',
    'Đi bộ mỗi ngày, bệnh vặt tự chán mà đi.',
    'Bụng dạ yếu vài hôm, ăn đồ ấm cho lành.',
    'Lòng nhẹ thì người khỏe. Bỏ qua được gì thì bỏ.',
    'Mắt mỏi vì màn hình. Nhìn xa một chút, như nhìn ra hồ sen.',
    'Sức đang lên, hợp bắt đầu tập môn mới.'] },
};
const TIPS = ['Thắp một nén hương rồi hãy quyết.', 'Hôm nay nói một lời cảm ơn thật lòng.', 'Gọi về nhà một cuộc.', 'Giúp một người lạ, phúc về nhanh lắm.', 'Mặc màu sáng khi ra đường.', 'Quét ít lá sân chùa, lòng cũng sạch theo.', 'Cười trước khi trả lời.', 'Dọn góc bàn cho gọn, lộc có chỗ mà ngồi.'];
const HUES = ['đỏ', 'vàng', 'trắng', 'xanh lá', 'xanh dương', 'tím', 'hồng', 'nâu'];
const DIRS = ['Đông', 'Tây', 'Nam', 'Bắc', 'Đông Nam', 'Đông Bắc', 'Tây Nam', 'Tây Bắc'];

const hashed = (s) => { const r = seeded(s); r(); r(); return (n) => Math.floor(r() * n); };

/** Cùng người, cùng ngày, cùng câu hỏi thì thầy nói y như cũ */
export function readBoi(pid, day, topic, giap) {
  const r = hashed(`boi|${pid}|${day}|${topic}|${giap}`);
  return { stars: 3 + r(3), who: `Tuổi ${GIAP[giap]} ${GIAP_SAY[giap]}.`, line: TOPICS[topic].lines[r(8)], tip: TIPS[r(TIPS.length)], num: 1 + r(99), hue: HUES[r(HUES.length)], dir: DIRS[r(DIRS.length)] };
}

const DUYEN = [
  [95, 'tri kỷ kiếp trước, kiếp này gặp lại'], [88, 'nói một câu là hiểu mười câu'], [80, 'càng nói chuyện càng hợp'],
  [72, 'cạ cứng đi chơi, đi ăn'], [0, 'khác tính mà bù cho nhau'],
];
/** Hai người hợp nhau bao nhiêu phần trăm hôm nay (A xem B hay B xem A đều như nhau) */
export function readDuyen(a, b, day) {
  const pct = 62 + hashed(`duyen|${[a, b].sort().join('|')}|${day}`)(38);
  return { pct, text: DUYEN.find(([min]) => pct >= min)[1] };
}

// ───────────────────────── Xin chữ ông đồ ─────────────────────────
export const CHU = [
  { c: 'Phúc', d: 'Phúc đức đầy nhà, con cháu sum vầy.' }, { c: 'Lộc', d: 'Lộc tới từ bàn tay chăm chỉ.' },
  { c: 'Thọ', d: 'Ông bà cha mẹ sống lâu, khỏe mạnh.' }, { c: 'An', d: 'Lòng an thì đâu cũng là nhà.' },
  { c: 'Tâm', d: 'Giữ tâm sáng, việc gì cũng sáng.' }, { c: 'Đức', d: 'Có đức mặc sức mà ăn.' },
  { c: 'Trí', d: 'Học tới đâu, sáng tới đó.' }, { c: 'Nhẫn', d: 'Nhịn một lúc, gió yên sóng lặng.' },
  { c: 'Duyên', d: 'Có duyên ngàn dặm cũng gặp.' }, { c: 'Hiếu', d: 'Thương cha kính mẹ là gốc.' },
  { c: 'Tài', d: 'Tài năng nở đúng lúc.' }, { c: 'Vui', d: 'Vui một ngày bằng mười thang thuốc.' },
];

// ───────────────────────── Thả hoa đăng ─────────────────────────
export const WISHES = ['Cả nhà bình an, mạnh khỏe', 'Thi đâu đậu đó', 'Mong người thương luôn vui', 'Năm mới làm ăn phát đạt', 'Bạn bè còn mãi bên nhau', 'Bớt lo, ngủ ngon'];
const POND = { x0: -15, x1: -4.6, z0: 24, z1: 35 };
/** Chỗ thả đèn trên hồ trái: tránh đảo Quan Âm và các đèn đã có */
export function lanternSpot(taken, rand = Math.random) {
  let best = null, gap = -1;
  for (let i = 0; i < 24; i++) {
    const x = POND.x0 + rand() * (POND.x1 - POND.x0), z = POND.z0 + rand() * (POND.z1 - POND.z0);
    if (Math.hypot(x + 9.8, z - 29.5) < 2.6) continue;
    const d = Math.min(9, ...taken.map((t) => Math.hypot(t.x - x, t.z - z)));
    if (d > gap) { gap = d; best = { x: Math.round(x * 100) / 100, z: Math.round(z * 100) / 100 }; }
  }
  return best || { x: -6, z: 26 };
}
