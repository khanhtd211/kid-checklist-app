/* ---------- Storage ---------- */
const STORAGE_KEY = 'kidChecklistData_v2';
const LEGACY_KEY = 'kidChecklistData_v1';
const DAY_NAMES = ['CN','T2','T3','T4','T5','T6','T7'];
const DAY_NAMES_FULL = ['Chủ nhật','Thứ 2','Thứ 3','Thứ 4','Thứ 5','Thứ 6','Thứ 7'];
// Kho biểu tượng chia theo chủ đề — dùng cho bộ chọn icon (nút bấm → mở bảng chọn,
// xem renderEmojiPicker()). Mỗi màn hình cấu hình chỉ hiện các chủ đề hợp với nó
// (EMOJI_SETS). Thêm icon mới: chỉ cần bổ sung vào đúng chủ đề ở đây.
const EMOJI_CATALOG = {
  chores: { name:'Việc nhà',    icon:'🧹', emojis:['🛏️','🧹','🧺','👕','🧦','👟','🍽️','🧽','🗑️','📦','🧸','🪴','🌱','🐶','🐱','🐟'] },
  study:  { name:'Học tập',     icon:'📚', emojis:['📚','📖','📓','✏️','🖊️','📝','🎒','🧮','🔢','🔤','📐','🌍','🔬','🧪','💻','🗣️'] },
  // "Khác": chủ yếu việc to-do lặt vặt hằng ngày — uống thuốc, uống sữa, ngủ sớm, luyện tập...
  other:  { name:'Khác',        icon:'💊', emojis:['💊','🥛','💧','🍎','🥦','🍳','⏰','😴','🌙','📵','📺','🏃','🤸','🧘','🚲','⚽️','🎹','🎨','🧩','🙏','❤️','🎯','⭐️'] },
  sport:  { name:'Vận động',    icon:'⚽️', emojis:['🏃','⚽️','🏀','🏐','🏸','🎾','🏓','🏊','🚴','🚲','🛹','⛸️','🤸','🧗','🥋','🩰','⛹️'] },
  talent: { name:'Năng khiếu',  icon:'🎨', emojis:['🎹','🎸','🎻','🥁','🎤','🎼','🎨','🖍️','🖌️','✂️','🎭','🧩','♟️','📷'] },
  fun:    { name:'Giải trí',    icon:'🎮', emojis:['🎮','📺','🎬','🍿','🎧','📱','🧸','🪀','🎲','🪁','🛝','🎈'] },
  treat:  { name:'Món ngon',    icon:'🍦', emojis:['🍦','🍭','🍬','🍫','🍩','🧁','🍰','🍕','🍔','🍟','🥤','🧋'] },
  outing: { name:'Đi chơi',     icon:'🎡', emojis:['🎡','🎢','🎠','🎪','🏖️','🏕️','🏞️','🦁','🛍️','🚗','✈️','🎟️'] },
  money:  { name:'Tiền & quà',  icon:'🎁', emojis:['🎁','💵','💰','🪙','🏆','🎖️','🌟','🎀'] },
  kids:   { name:'Bé',          icon:'🧒', emojis:['🧒','👦','👧','👶','🧑','👸','🤴','🧚','🧜','🦸','🦹','🥷','🧙','🎅'] },
  animals:{ name:'Con vật',     icon:'🐶', emojis:['🐱','🐶','🦁','🐯','🐰','🦄','🐻','🐼','🐨','🦊','🐸','🐵','🐹','🐷','🐮','🐧','🐤','🦉','🐢','🐙','🦋','🐳','🐬','🦈','🦖','🦕'] },
  funny:  { name:'Vui nhộn',    icon:'🤖', emojis:['🤖','👽','👻','🎃','⛄️','🌈','🚀','🌟','🍀','🌻'] },
};
const EMOJI_SETS = {
  task:   ['study','chores','other'],
  cls:    ['study','talent','sport'],
  reward: ['fun','treat','outing','money','sport','talent','study'],
  avatar: ['kids','animals','funny'],
};
function flattenEmojiSet(setKey){
  return [...new Set(EMOJI_SETS[setKey].flatMap(k => EMOJI_CATALOG[k].emojis))];
}
const AVATAR_CHOICES = flattenEmojiSet('avatar');
// Icon "đặc biệt" trong bộ chọn biểu tượng của checklist chính: chọn icon này cho
// 1 việc bất kỳ (không cần đúng tên) sẽ tự động tick việc đó khi bé ghi bài tập về
// nhà trong ngày — xem autoTickHomeworkLinkedTasks(). Dùng thẳng emoji làm "công
// tắc" (không cần thêm field riêng trên task) để không phải thêm UI mới trong modal.
const HOMEWORK_LINK_EMOJI = '🎒';
// Tên việc gợi ý điền sẵn khi bé/phụ huynh CHỌN icon 🎒 (bấm chọn, không phải chỉ
// mở modal sửa việc đã có sẵn icon này) — để tên việc đồng bộ giữa các gia đình.
const HOMEWORK_LINK_TASK_TITLE = 'Ghi danh sách bài tập về nhà';
const SUBJECT_CHOICES = [
  { key:'toan', name:'Toán', emoji:'🧮' },
  { key:'tviet', name:'Tiếng Việt', emoji:'📖' },
  { key:'tanh', name:'Tiếng Anh', emoji:'🔤' },
  { key:'khoahoc', name:'Khoa học', emoji:'🔬' },
  { key:'vatly', name:'Vật lý', emoji:'⚛️' },
  { key:'hoahoc', name:'Hoá học', emoji:'🧪' },
  { key:'sinhhoc', name:'Sinh học', emoji:'🧬' },
  { key:'mythuat', name:'Mỹ thuật', emoji:'🎨' },
  { key:'amnhac', name:'Âm nhạc', emoji:'🎵' },
  { key:'tinhoc', name:'Tin học', emoji:'💻' },
  { key:'hocthem', name:'Học thêm', emoji:'🏫' },
  { key:'khac', name:'Khác', emoji:'📚' },
];
const GIFT_REASONS = [
  { emoji:'🎓', text:'Đạt điểm cao' },
  { emoji:'🧹', text:'Làm việc nhà' },
  { emoji:'🤝', text:'Giúp đỡ người khác' },
  { emoji:'💖', text:'Ngoan, lễ phép' },
  { emoji:'🎁', text:'Khác' },
];
const DEDUCT_REASONS = [
  { emoji:'😤', text:'Không nghe lời' },
  { emoji:'🤥', text:'Nói dối' },
  { emoji:'😠', text:'Cãi lại, vô lễ' },
  { emoji:'👊', text:'Đánh/cắn bạn' },
  { emoji:'⚠️', text:'Khác' },
];
// Câu động viên hiển thị ở trang Hôm nay/To-do vào ngày nghỉ — cố ý viết nhiều câu
// khác nhau, chọn NGẪU NHIÊN mỗi lần render (xem pickDayOffMessage()) thay vì 1 câu
// cố định, để app có cảm giác luôn mới mẻ thay vì lặp lại nhàm chán. Giọng văn thiên
// về động viên/ăn mừng, tránh kiểu giải thích luật hay ra lệnh. {name} sẽ được thay
// bằng tên thật của bé (VD "Múp") thay vì gọi chung chung "con/bé". Mỗi câu có 1
// icon riêng phù hợp nội dung (thay vì lặp lại icon 🌴 — icon đó đã dùng riêng cho
// badge trạng thái ngày nghỉ trên tabbar rồi, tránh lặp 3 chỗ cùng lúc trên 1 màn hình).
const DAYOFF_TASK_MESSAGES = [
  { icon:'🎈', text:'Yay, hôm nay {name} được nghỉ rồi! Tha hồ chơi, đọc truyện hay làm điều mình thích nhé!' },
  { icon:'🎉', text:'Ngày nghỉ đặc biệt! {name} không cần làm checklist đâu, hôm nay là ngày của riêng {name} đó!' },
  { icon:'🛝', text:'Nắng đẹp thế này, {name} ra ngoài chơi hay cuộn tròn xem phim đều tuyệt cả!' },
  { icon:'🍦', text:'Bụng đói thì ăn, buồn ngủ thì ngủ — hôm nay {name} chẳng có việc gì "phải làm" cả!' },
  { icon:'👨‍👩‍👧', text:'Hôm nay {name} dành để chơi thật vui bên người thân yêu nhé!' },
  { icon:'😴', text:'{name} nghỉ xả hơi một hôm để mai lại tràn đầy năng lượng nào!' },
  { icon:'🧸', text:'{name} không cần tick việc gì hôm nay — cứ vui chơi thật thoải mái nhé!' },
  { icon:'🎮', text:'Bíp bíp, chế độ nghỉ ngơi của {name} được kích hoạt! Chúc {name} một ngày thật vui!' },
];
const DAYOFF_TODO_MESSAGES = [
  { icon:'🎪', text:'Hôm nay nghỉ rồi, chuỗi ngày 🔥 của {name} vẫn an toàn, cứ yên tâm vui chơi nhé!' },
  { icon:'👨‍👩‍👧', text:'Ngày nghỉ đến rồi! {name} xếp to-do qua một bên, tận hưởng thời gian bên gia đình thôi!' },
  { icon:'🛌', text:'Nghỉ ngơi một hôm cũng đáng lắm, {name} ơi — mai mình lại tiếp tục nào!' },
  { icon:'🎨', text:'Hôm nay là ngày để {name} chơi thật vui, chuỗi ngày không đi đâu cả đâu!' },
  { icon:'🍭', text:'{name} cứ thảnh thơi nhé, ngày mai to-do lại chờ quay lại thôi!' },
  { icon:'⚡', text:'{name} nạp đầy năng lượng hôm nay, mai lại chinh phục tiếp chuỗi ngày nào!' },
  { icon:'⚽', text:'Không có to-do nào hôm nay cả — {name} tự do tận hưởng ngày nghỉ nhé!' },
  { icon:'🎠', text:'Ngày nghỉ vui vẻ, {name} ơi! Chuỗi ngày vẫn giữ nguyên, cứ nghỉ ngơi thoải mái!' },
];
function pickRandom(arr){ return arr[Math.floor(Math.random() * arr.length)]; }
// Hash chuỗi đơn giản -> số nguyên dương, dùng để CHỌN CÂU CỐ ĐỊNH theo ngày (xem
// pickDayOffMessage) thay vì Math.random() thật — nếu random thật mỗi lần render,
// 1 ngày nghỉ mà bé mở app qua lại nhiều lần sẽ thấy đổi câu liên tục, làm "cạn"
// kho câu rất nhanh. Hash theo dateKey đảm bảo CÙNG 1 ngày luôn ra CÙNG 1 câu, chỉ
// đổi khi sang ngày nghỉ khác.
function hashStringToInt(s){
  let h = 0;
  for(let i=0; i<s.length; i++){ h = (h * 31 + s.charCodeAt(i)) >>> 0; }
  return h;
}
function pickDayOffMessage(arr, seed, name){
  const m = arr[hashStringToInt(seed) % arr.length];
  return { icon: m.icon, text: m.text.split('{name}').join(name) };
}

function uid(prefix){ return (prefix||'t') + Math.random().toString(36).slice(2,9); }

function defaultTasks(){
  return [
    { id: uid(), title: 'Đánh răng buổi sáng', emoji: '🪥', days:[0,1,2,3,4,5,6] },
    { id: uid(), title: 'Dọn giường', emoji: '🛏️', days:[0,1,2,3,4,5,6] },
    { id: uid(), title: 'Làm bài tập', emoji: '📚', days:[1,2,3,4,5] },
    { id: uid(), title: 'Đọc sách 15 phút', emoji: '📖', days:[0,1,2,3,4,5,6] },
  ];
}
function defaultTodos(){
  return [
    { id: uid(), title: 'Uống thuốc', emoji: '💊', days:[0,1,2,3,4,5,6] },
    { id: uid(), title: 'Uống sữa', emoji: '🥛', days:[0,1,2,3,4,5,6] },
  ];
}
function defaultRewards(){
  return [
    { id: uid(), threshold: 5, title: 'Xem phim hoạt hình', emoji: '🎬' },
    { id: uid(), threshold: 15, title: 'Đi công viên', emoji: '🎡' },
    { id: uid(), threshold: 30, title: 'Mua đồ chơi nhỏ', emoji: '🧸' },
  ];
}
function newProfile(name, avatar){
  return {
    id: uid('p'),
    name: name || 'Bé',
    avatar: avatar || AVATAR_CHOICES[0],
    tasks: defaultTasks(),
    rewards: defaultRewards(),
    logs: {},        // { 'YYYY-MM-DD': { taskId: true } }
    starDays: {},    // { 'YYYY-MM-DD': true } -> a star was earned that day
    stars: 0,
    starHistory: [], // [{ id, type:'complete'|'gift', dateKey, amount, reason, emoji, at }]
    todos: defaultTodos(),  // việc nên làm, không bắt buộc, không tính sao
    todoLogs: {},           // { 'YYYY-MM-DD': { todoId: true } }
    todoCompleteDays: {},   // { 'YYYY-MM-DD': true|false } -> chốt lại NGAY khi ngày đó có
                             // tương tác, để sau này sửa/xoá to-do không làm đổi lại kết quả
                             // của các ngày cũ (tránh tính streak sai hồi tố)
    milestoneGifts: {},     // { '100': { stars, title, emoji } } quà Bố/Mẹ đặt cho từng mốc,
                             // chưa đặt thì dùng defaultMilestoneStars()
    milestoneOpened: {},    // { '100': 1 } -> hộp quà của mốc đã mở, xem openMilestoneGift()
    // pet: 'rong' | 'ky-lan' — thú cưng, CHỈ có field này sau khi bé chọn, xem renderPet()
    todoBadges: [],         // [3, 7, 14, ...] mốc chuỗi ngày đã mở khoá, không liên quan sao
    vouchers: [],           // [{ id, title, emoji, cost, status:'unused'|'used', redeemedAt, usedAt }]
    homework: [],           // bài tập về nhà: [{ id, subject, title, dueDate:'YYYY-MM-DD',
                             // note, status:'pending'|'done', createdAt, doneAt }]
    dayOffDates: {},        // { 'YYYY-MM-DD': true } -> ngày nghỉ, không cần checklist/to-do,
                             // không tính sao, không tính streak (xem isDayOff())
    streakFreezes: 0,       // số vật phẩm "❄️ Đóng băng streak" đang có, mua bằng sao
    frozenDays: {},         // { 'YYYY-MM-DD': true } -> ngày đã dùng freeze để giữ streak,
                             // xem applyStreakFreezes()
    extraClasses: [],       // lịch học thêm (cố định, học lặp lại theo tuần): [{ id, title,
                             // emoji, days:[0-6] (0=CN), startTime:'HH:MM', endTime:'HH:MM'|null }]
  };
}
function defaultAppData(){
  const p = newProfile('Bé 1', '🧒');
  return { profiles: [p], activeProfileId: p.id, parentPin: null };
}

function loadAppData(){
  // Bản chính thiếu/hỏng thì lấy "bản gốc" đồng bộ gần nhất. Tuyệt đối không quay về dữ
  // liệu mặc định khi máy vẫn còn bản gốc: phép gộp sẽ hiểu là máy này đã XOÁ hết mọi
  // thứ rồi xoá luôn trên mây. (Ghi thẳng tên key vì SYNC_BASE_KEY khai báo ở cuối file.)
  for(const key of [STORAGE_KEY, 'kidChecklistSyncBase_v1']){
    try{
      const parsed = JSON.parse(localStorage.getItem(key));
      if(parsed && Array.isArray(parsed.profiles) && parsed.profiles.length) return parsed;
    }catch(e){}
  }
  try{
    // Migrate from old single-profile schema if present
    const legacyRaw = localStorage.getItem(LEGACY_KEY);
    if(legacyRaw){
      const l = JSON.parse(legacyRaw);
      const p = {
        id: uid('p'),
        name: l.childName || 'Bé 1',
        avatar: '🧒',
        tasks: l.tasks || defaultTasks(),
        rewards: l.rewards || defaultRewards(),
        logs: l.logs || {},
        starDays: l.starDays || {},
        stars: l.stars || 0,
        starHistory: [],
        todos: [],
        todoLogs: {},
      };
      return { profiles: [p], activeProfileId: p.id, parentPin: null };
    }
    return defaultAppData();
  }catch(e){ return defaultAppData(); }
}

// Chuỗi dữ liệu gần nhất mà tab này đã đọc/ghi ở localStorage — khác đi nghĩa là tab
// khác vừa lưu, xem reloadIfStorageChanged().
let lastStoredRaw = null;
// Ghi dữ liệu TRƯỚC, bản gốc đồng bộ SAU, và luôn ghi theo cặp: nếu bản gốc mới hơn dữ
// liệu thì phép gộp tưởng máy này đã xoá các tick mới rồi xoá thật trên mây.
function persistAppData(){
  const raw = JSON.stringify(appData);
  try{
    localStorage.setItem(STORAGE_KEY, raw);
    lastStoredRaw = raw;
    if(syncBaseRaw && localStorage.getItem(SYNC_BASE_KEY) !== syncBaseRaw) localStorage.setItem(SYNC_BASE_KEY, syncBaseRaw);
  }catch(err){
    console.error('Lưu trên máy lỗi', err); // vẫn đi tiếp để còn đẩy được lên mây
    noteSyncDiag({}, { where: 'save', err });
  }
}
function saveAppData(){
  persistAppData();
  if(getSyncCode()) schedulePush();
}

// Khai báo ở đây (không phải cạnh renderPet) vì normalizeAppData() chạy ngay lúc tải file.
const PETS_VALID = ['rong', 'ky-lan'];
function normalizeAppData(){
// Migrate/normalize fields for data saved before the PIN & star-history feature existed
if(typeof appData.parentPin === 'undefined') appData.parentPin = null;
(appData.profiles || []).forEach(p=>{
  if(!Array.isArray(p.todos)) p.todos = [];
  if(!p.todoLogs || typeof p.todoLogs !== 'object') p.todoLogs = {};
  if(!p.todoCompleteDays || typeof p.todoCompleteDays !== 'object') p.todoCompleteDays = {};
  if(!Array.isArray(p.todoBadges)) p.todoBadges = [];
  // KHÔNG gán null khi chưa có: máy cập nhật sau sẽ bị hiểu là "vừa đổi thành null" và xoá
  // mất lựa chọn bé đã làm ở máy khác khi gộp.
  if('pet' in p && !PETS_VALID.includes(p.pet)) delete p.pet;
  if(!isPlainObj(p.milestoneGifts)) p.milestoneGifts = {};
  if(!isPlainObj(p.milestoneOpened)){
    // Lần đầu có tính năng hộp quà: các mốc DƯỚI 100 ngày đã đạt trước đó coi như Bố/Mẹ
    // đã thưởng tay rồi, không cho mở lại để nhận sao lần nữa.
    p.milestoneOpened = {};
    p.todoBadges.filter(n => n < 100).forEach(n=>{ p.milestoneOpened[n] = 1; });
  }
  if(!Array.isArray(p.homework)) p.homework = [];
  if(!p.dayOffDates || typeof p.dayOffDates !== 'object') p.dayOffDates = {};
  if(typeof p.streakFreezes !== 'number' || p.streakFreezes < 0) p.streakFreezes = 0;
  if(!p.frozenDays || typeof p.frozenDays !== 'object') p.frozenDays = {};
  if(!Array.isArray(p.extraClasses)) p.extraClasses = [];
  // Bài tập về nhà không cần theo dõi nhiều tháng: bài nào hạn nộp thuộc THÁNG
  // TRƯỚC (dù đã làm hay chưa) tự động bị dọn khỏi danh sách mỗi khi app mở lại
  // vào tháng mới. Trong cùng 1 tháng, bài quá hạn (đã qua ngày, chưa tick xong)
  // vẫn được GIỮ LẠI để hiện ở card "⚠️ Quá hạn" + tính vào thống kê tháng này —
  // xem renderHomeworkPage(). Trước đây dọn theo NGÀY, nhưng đổi sang theo THÁNG
  // để có đủ dữ liệu làm 2 tính năng trên (theo yêu cầu user).
  p.homework = p.homework.filter(h => monthKeyOf(h.dueDate) >= monthKeyOf(todayKey()));
  if(!Array.isArray(p.starHistory)){
    const hist = [];
    Object.keys(p.starDays || {}).forEach(dateKey=>{
      if(p.starDays[dateKey]){
        const ts = new Date(dateKey + 'T12:00:00').getTime();
        hist.push({ id: uid('h'), type:'complete', dateKey, amount:1, reason:'Hoàn thành hết việc trong ngày', emoji:'✅', at: isNaN(ts) ? Date.now() : ts });
      }
    });
    (p.giftLogs || []).forEach(g=>{
      hist.push({ id: g.id || uid('h'), type:'gift', dateKey: g.dateKey, amount: g.amount, reason: g.reason, emoji: g.emoji || '🌟', at: g.at || Date.now() });
    });
    hist.sort((a,b)=>(b.at||0)-(a.at||0));
    p.starHistory = hist;
  }
  if(!Array.isArray(p.vouchers)){
    // Tạo phiếu quà từ các lần đổi thưởng trước đây (khi chưa có hệ thống phiếu) — mặc định "chưa dùng"
    const vouchers = [];
    (p.starHistory || []).filter(h=>h.type==='redeem').forEach(h=>{
      vouchers.push({
        id: uid('v'),
        title: h.reason,
        emoji: h.emoji || '🎫',
        cost: Math.abs(h.amount),
        status: 'unused',
        redeemedAt: h.at || Date.now(),
        usedAt: null,
      });
    });
    p.vouchers = vouchers;
  }
  // Sửa dữ liệu cũ: các lần hoàn sao (huỷ phiếu) từng bị ghi nhầm loại 'gift',
  // khiến thống kê "Được Bố/Mẹ tặng" bị cộng nhầm — chuyển lại đúng về loại 'redeem'.
  (p.starHistory || []).forEach(h=>{
    if(h.type === 'gift' && typeof h.reason === 'string' && h.reason.indexOf('Hoàn sao (huỷ phiếu') === 0){
      h.type = 'redeem';
    }
  });
});
}

let appData = loadAppData();
normalizeAppData();
// Đối chiếu lại sao hôm nay ngay khi mở app — bắt các trường hợp dữ liệu bị cộng/
// thu hồi sai sao từ TRƯỚC khi có reconcileTodayStar() (VD: bé lách lịch việc rồi
// Bố/Mẹ sửa lại nhưng chưa có gì tick/sửa thêm để tự đối chiếu). Chỉ sửa dữ liệu ở
// đây (an toàn gọi trước khi DOM sẵn sàng) — phần hiện thông báo (nếu có thay đổi)
// để dành tới khi DOMContentLoaded xong mới hiện modal.
const startupStarReconcileResult = reconcileTodayStar();
// Lưu trực tiếp bằng localStorage (KHÔNG gọi saveAppData()) — saveAppData() còn
// gọi getSyncCode(), phụ thuộc hằng số SYNC_CODE_KEY khai báo ở cuối file (phần
// đồng bộ Firebase), lúc này CHƯA được khởi tạo (script mới chạy tới đây) nên sẽ
// crash "Cannot access before initialization", làm hỏng toàn bộ phần chạy sau đó
// (kể cả DOMContentLoaded không được đăng ký, app không hiện được gì). Đồng bộ
// lên mây (nếu có bật) sẽ tự chạy ở lần saveAppData() kế tiếp bình thường.
if(startupStarReconcileResult) localStorage.setItem(STORAGE_KEY, JSON.stringify(appData));
lastStoredRaw = localStorage.getItem(STORAGE_KEY);

function getProfile(id){ return appData.profiles.find(p=>p.id===id); }
function activeProfile(){ return getProfile(appData.activeProfileId) || appData.profiles[0]; }

/* ---------- Date helpers ---------- */
function pad(n){ return n<10?'0'+n:''+n; }
function toKey(d){ return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`; }
function todayDate(){ return new Date(); }
function todayKey(){ return toKey(todayDate()); }
function addDays(d, n){ const nd = new Date(d); nd.setDate(nd.getDate()+n); return nd; }
function weekdayOf(d){ return d.getDay(); } // 0 Sun .. 6 Sat
function startOfWeek(d){ // Monday as start
  const wd = weekdayOf(d);
  const diff = wd === 0 ? -6 : 1 - wd;
  return addDays(d, diff);
}
function fmtHuman(d){
  return `${DAY_NAMES_FULL[weekdayOf(d)]}, ${pad(d.getDate())}/${pad(d.getMonth()+1)}`;
}
function monthKeyOf(dateKey){ return (dateKey||'').slice(0,7); } // 'YYYY-MM-DD' -> 'YYYY-MM'

/* ---------- Core logic (scoped to active profile) ---------- */
// Việc mới thêm chỉ tính TỪ ngày thêm trở đi (giống to-do), để các ngày trước đó không bị
// báo "thiếu" ở Thống kê. Việc cũ không có createdAt thì áp dụng mọi ngày như trước.
function isTaskOnDate(t, d){
  const key = toKey(d);
  if(t.createdAt && toKey(new Date(t.createdAt)) > key) return false;
  return t.onceDate ? t.onceDate === key : (t.days||[]).includes(weekdayOf(d));
}
function tasksForDate(d, p = activeProfile()){
  return (p.tasks || []).filter(t => isTaskOnDate(t, d));
}
function taskScheduleLabel(t){
  if(t.onceDate) return `📅 ${fmtDateShort(t.onceDate)}`;
  return t.days.length===7 ? 'Hàng ngày' : t.days.map(d=>DAY_NAMES[d]).join(', ');
}
function isDone(dateKey, taskId){
  const p = activeProfile();
  return !!(p.logs[dateKey] && p.logs[dateKey][taskId]);
}
function setDone(dateKey, taskId, val){
  const p = activeProfile();
  if(!p.logs[dateKey]) p.logs[dateKey] = {};
  if(val) p.logs[dateKey][taskId] = true;
  else delete p.logs[dateKey][taskId];
}
function progressFor(d){
  const key = toKey(d);
  const list = tasksForDate(d);
  const done = list.filter(t => isDone(key, t.id)).length;
  return { done, total: list.length };
}

/* ---------- Ngày nghỉ (do Bố/Mẹ đánh dấu, cần mã PIN) ---------- */
// Ngày nghỉ: checklist + to-do không cần làm, không tick được, không tính sao,
// không tính (nhưng cũng không phá) streak to-do — xem addDayOffDate(),
// isTodoDayComplete() và các chỗ render bị chặn tương tác bên dưới.
function isDayOff(dateKey){
  const p = activeProfile();
  return !!(p.dayOffDates && p.dayOffDates[dateKey]);
}

/* ---------- Lịch học thêm (cố định theo tuần, Bố/Mẹ cấu hình ở Cài đặt) ---------- */
function fmtClassTime(c){
  return c.endTime ? `${c.startTime} - ${c.endTime}` : c.startTime;
}
function classScheduleLabel(c){
  const days = c.days.length===7 ? 'Hàng ngày' : c.days.map(d=>DAY_NAMES[d]).join(', ');
  return `${days} · ${fmtClassTime(c)}`;
}
// Danh sách lịch học thêm của 1 NGÀY (theo thứ trong tuần), sắp theo giờ bắt đầu
// — dùng cho widget "Hôm nay"/"Ngày mai" và card tổng hợp tuần ở tab Lịch học.
function classesForWeekday(wd){
  return (activeProfile().extraClasses || [])
    .filter(c => (c.days||[]).includes(wd))
    .sort((a,b)=> a.startTime.localeCompare(b.startTime));
}

/* ---------- Core logic: To-do (không bắt buộc, không tính sao) ---------- */
function fmtDateShort(dateKey){
  const [y,m,d] = dateKey.split('-');
  return `${d}/${m}/${y}`;
}
function todoScheduleLabel(t){
  if(t.onceDate) return `📅 ${fmtDateShort(t.onceDate)}`;
  return t.days.length===7 ? 'Hàng ngày' : t.days.map(d=>DAY_NAMES[d]).join(', ');
}
function todosForDate(d, p = activeProfile()){
  const wd = weekdayOf(d);
  const key = toKey(d);
  return (p.todos || []).filter(t => {
    // Việc to-do mới thêm chỉ áp dụng TỪ ngày được thêm trở đi, không tính ngược về
    // quá khứ — nếu không, các ngày cũ (trước khi việc này tồn tại) sẽ bị coi là
    // "chưa xong hết" một cách sai lệch (vì chưa có log cho việc mới), làm giảm
    // sai chuỗi ngày/huy hiệu đã đạt được. Việc cũ không có createdAt (tạo trước
    // khi có field này) thì không lọc, giữ nguyên hành vi áp dụng mọi ngày như cũ.
    if(t.createdAt && toKey(new Date(t.createdAt)) > key) return false;
    return t.onceDate ? t.onceDate === key : (t.days||[]).includes(wd);
  });
}
function isTodoDone(dateKey, todoId){
  const p = activeProfile();
  return !!(p.todoLogs[dateKey] && p.todoLogs[dateKey][todoId]);
}
function setTodoDone(dateKey, todoId, val){
  const p = activeProfile();
  if(!p.todoLogs[dateKey]) p.todoLogs[dateKey] = {};
  if(val) p.todoLogs[dateKey][todoId] = true;
  else delete p.todoLogs[dateKey][todoId];
}
function toggleTodo(todoId){
  if(checkDayRollover()) return; // màn hình còn hiện ngày hôm qua -> vẽ lại, không tick nhầm ngày
  const key = todayKey();
  if(isDayOff(key)) return; // ngày nghỉ: không cho tick (UI cũng đã ẩn checkbox)
  const wasDone = isTodoDone(key, todoId);
  setTodoDone(key, todoId, !wasDone);
  lockTodoDayComplete(key); // chốt lại kết quả hôm nay ngay lúc này, xem giải thích ở khai báo hàm
  saveAppData();
  const p = activeProfile();
  const streak = calcTodoStreak();
  checkTodoBadges(p, streak);
  renderTodoPage();
}

/* ---------- Chuỗi ngày & huy hiệu to-do (thúc đẩy, không liên quan sao) ---------- */
const STREAK_FREEZE_EMOJI = '❄️';
const STREAK_FREEZE_COST = 1; // giá cố định: 1 sao / 1 vật phẩm, xem buyStreakFreeze()
const TODO_STREAK_BADGES = [
  { days:3,   emoji:'🌱', title:'Mầm chăm chỉ' },
  { days:7,   emoji:'🔥', title:'Tuần lễ chăm chỉ' },
  { days:14,  emoji:'⭐', title:'Nửa tháng kiên trì' },
  { days:30,  emoji:'🏆', title:'Tháng vàng' },
  { days:60,  emoji:'💎', title:'Bền bỉ 60 ngày' },
  { days:100, emoji:'👑', title:'Huyền thoại 100 ngày' },
  { days:150, emoji:'🚀', title:'Phi hành gia bền bỉ' },
  { days:200, emoji:'🦁', title:'Sư tử dũng cảm' },
  { days:250, emoji:'🐉', title:'Rồng thần chăm chỉ' },
  { days:300, emoji:'🏰', title:'Lâu đài kiên trì' },
  { days:365, emoji:'🌍', title:'Trọn vẹn một năm' },
  { days:400, emoji:'🦄', title:'Kỳ lân diệu kỳ' },
  { days:500, emoji:'🌟', title:'Ngôi sao 500 ngày' },
  { days:600, emoji:'🪐', title:'Nhà thám hiểm vũ trụ' },
  { days:700, emoji:'⚡', title:'Tia chớp bền bỉ' },
  { days:800, emoji:'🌈', title:'Cầu vồng rực rỡ' },
  { days:900, emoji:'🦅', title:'Đại bàng vượt gió' },
  { days:1000, emoji:'🏅', title:'Kỷ lục 1000 ngày' },
];
// Sau 1000 ngày: cứ thêm 100 ngày lại có 1 mốc, để bé luôn còn mục tiêu phía trước.
for(let n=1100; n<=4000; n+=100) TODO_STREAK_BADGES.push({ days:n, emoji:'🌌', title:`Siêu huyền thoại ${n} ngày` });
const LOCKED_BADGES_SHOWN = 3; // chỉ hiện vài mốc kế tiếp, tránh 1 dãy ổ khoá dài làm bé nản

// Ghi lại (chốt) kết quả "ngày dateKey đã hoàn thành hết to-do chưa" NGAY tại thời
// điểm có tương tác trong ngày đó — dùng cho ngày hôm nay (ngày duy nhất còn tick
// được). Một khi ngày đó trôi qua, giá trị ghi lần cuối sẽ tự "đông cứng" vĩnh viễn:
// không còn tương tác nào ghi đè lên key ngày đó nữa, nên sau này thêm/sửa/xoá to-do
// sẽ KHÔNG làm đổi lại kết quả của các ngày cũ (né được bug tính streak sai hồi tố).
function lockTodoDayComplete(dateKey){
  const p = activeProfile();
  const list = todosForDate(dateFromKey(dateKey));
  p.todoCompleteDays = p.todoCompleteDays || {};
  p.todoCompleteDays[dateKey] = list.length > 0 && list.every(t=>isTodoDone(dateKey, t.id));
}

// Nguồn sự thật cho "ngày đó đã xong hết to-do chưa": ưu tiên bản ghi đã chốt
// (todoCompleteDays); nếu chưa có (dữ liệu cũ trước khi có tính năng này, hoặc
// ngày chưa từng tương tác) thì fallback tính theo lịch to-do hiện tại như cũ.
// Trả về true/false, hoặc null nếu ngày đó không có to-do nào được lên lịch.
function isTodoDayComplete(dateKey){
  // Ngày nghỉ: coi như "không có to-do nào" (null) để calcTodoStreak() tự bỏ qua,
  // không cộng cũng không phá streak — tái dùng đúng nhánh xử lý null có sẵn.
  if(isDayOff(dateKey)) return null;
  const p = activeProfile();
  // Ngày đã dùng ❄️ Đóng băng streak để "cứu" — coi như null (bỏ qua) giống ngày
  // nghỉ, xem applyStreakFreezes().
  if(p.frozenDays && p.frozenDays[dateKey]) return null;
  if(p.todoCompleteDays && typeof p.todoCompleteDays[dateKey] === 'boolean'){
    return p.todoCompleteDays[dateKey];
  }
  const list = todosForDate(dateFromKey(dateKey));
  if(list.length === 0) return null;
  return list.every(t=>isTodoDone(dateKey, t.id));
}

function calcTodoStreak(){
  let d = todayDate();
  const key0 = toKey(d);
  const todayComplete = isTodoDayComplete(key0) === true;
  if(!todayComplete) d = addDays(d, -1);

  let streak = 0;
  // Đang chờ dữ liệu từ mây (hoặc mất mạng) nên chưa dùng ❄️ thật: tạm tính như đã dùng
  // để chuỗi ngày không hiện về 0 rồi nhảy lại.
  let pendingFreezes = canUseFreezes() ? 0 : (activeProfile().streakFreezes || 0);
  for(let i=0; i<5000; i++){
    const key = toKey(d);
    const status = isTodoDayComplete(key);
    if(status === null){ d = addDays(d, -1); continue; } // ngày đó không có to-do nào — bỏ qua, không phá chuỗi
    if(!status){
      if(pendingFreezes <= 0 || key === key0) break;
      pendingFreezes--; d = addDays(d, -1); continue;
    }
    if(key !== key0) pendingFreezes = 0; // ❄️ chỉ cứu các ngày lỡ liền trước hôm nay
    streak++;
    d = addDays(d, -1);
  }
  return streak;
}
// Sửa lại các ngày bị ghi nhận sai, chỉ theo hướng có lợi cho bé:
// 1) 3 ngày gần nhất (kể cả hôm nay) đã chốt "chưa xong" nhưng với danh sách hiện tại
//    thực ra đã xong hết (VD to-do bị xoá sau khi chốt) -> nâng lên true.
// 2) Ngày đã dùng ❄️ mà thật ra đã xong hết -> hoàn lại ❄️. Fix bug thật 23/12: Nhộng
//    làm hết to-do nhưng máy khác mở app khi chưa nhận được tick nên trừ ❄️ oan.
function relockRecentTodoDays(){
  const p = activeProfile();
  if(!p || !p.todoCompleteDays) return false;
  const frozen = p.frozenDays || {};
  let changed = false;
  for(let i=0; i<=2; i++){
    const key = toKey(addDays(todayDate(), -i));
    if(p.todoCompleteDays[key] === true || isDayOff(key)) continue;
    if(p.todoCompleteDays[key] === undefined && !frozen[key]) continue;
    const list = todosForDate(dateFromKey(key));
    if(list.length === 0 || !list.every(t=>isTodoDone(key, t.id))) continue;
    p.todoCompleteDays[key] = true;
    changed = true;
  }
  Object.keys(frozen).forEach(key=>{
    if(p.todoCompleteDays[key] !== true) return;
    delete frozen[key];
    p.streakFreezes = (p.streakFreezes || 0) + 1;
    changed = true;
  });
  if(changed) saveAppData();
  return changed;
}
// Tự động dùng ❄️ Đóng băng streak cho các ngày gần đây nhất bị bỏ lỡ (chưa hoàn
// thành hết to-do), miễn còn vật phẩm — mô phỏng cơ chế "streak freeze" của
// Duolingo. Duyệt lùi từ hôm qua (hôm nay chưa qua nên chưa xét): ngày nghỉ/đã
// freeze/không có to-do (null) thì bỏ qua và đi tiếp; ngày đã hoàn thành (true)
// thì dừng (không cần freeze thêm). CHỈ dùng khi đủ ❄️ cho mọi ngày lỡ và phía trước có
// chuỗi để cứu; không thì giữ nguyên ❄️ cho bé (trước đây vẫn bị trừ mà chuỗi vẫn đứt).
// Idempotent nhờ frozenDays đánh dấu — gọi lại nhiều lần trong ngày không bị trừ thêm.
// Khi có bật đồng bộ: CHỈ dùng sau khi đã nhận dữ liệu mới nhất từ mây (syncFresh) —
// máy lâu chưa mở chưa biết hôm qua bé đã tick ở máy khác.
function applyStreakFreezes(){
  const p = activeProfile();
  relockRecentTodoDays();
  if(!p || !p.streakFreezes || !canUseFreezes()) return false;
  p.frozenDays = p.frozenDays || {};
  let d = addDays(todayDate(), -1);
  const missed = [];
  let hasStreak = false;
  for(let i=0; i<365; i++){
    const key = toKey(d);
    d = addDays(d, -1);
    const status = isTodoDayComplete(key); // null = ngày nghỉ / đã dùng ❄️ / không có to-do
    if(status === null) continue;
    if(status === true){ hasStreak = true; break; }
    missed.push(key);
    if(missed.length > p.streakFreezes) break;
  }
  if(!hasStreak || !missed.length) return false;
  missed.forEach(key=>{ p.frozenDays[key] = true; });
  p.streakFreezes -= missed.length;
  saveAppData();
  return true;
}

function checkTodoBadges(p, streak){
  p.todoBadges = p.todoBadges || [];
  const newlyUnlocked = TODO_STREAK_BADGES.filter(b => streak >= b.days && !p.todoBadges.includes(b.days));
  if(newlyUnlocked.length){
    newlyUnlocked.forEach(b => p.todoBadges.push(b.days));
    saveAppData();
    const b = newlyUnlocked[newlyUnlocked.length - 1];
    showGiftBoxModal(b.days);
  }
}

/* ---------- Hộp quà theo mốc chuỗi to-do ---------- */
// Mỗi mốc huy hiệu có 1 hộp quà: Bố/Mẹ đặt sẵn sao + phiếu quà ở Cài đặt, bé tự bấm mở khi
// đạt mốc. Mỗi mốc chỉ nhận 1 lần (milestoneOpened), đứt chuỗi rồi đạt lại không có thêm.
function defaultMilestoneStars(days){
  if(days === 365) return 50;
  if(days < 100) return { 3:1, 7:2, 14:3, 30:5, 60:7 }[days] || 1;
  return Math.min(100, Math.round(days / 10));
}
function milestoneGift(p, days){
  const g = (p.milestoneGifts || {})[days];
  return g ? { stars: g.stars || 0, title: g.title || '', emoji: g.emoji || '🎁' }
           : { stars: defaultMilestoneStars(days), title: '', emoji: '🎁' };
}
function giftBoxImg(days, open){
  const kind = days >= 365 ? 'royal' : (days >= 100 ? 'gold' : (days >= 30 ? 'silver' : 'wood'));
  return `img/gift/${kind}-${open ? 'open' : 'closed'}.webp`;
}
// Các hộp đã đạt mốc nhưng chưa mở, mốc nhỏ trước.
function readyGiftDays(p){
  return TODO_STREAK_BADGES.map(b=>b.days)
    .filter(n => (p.todoBadges || []).includes(n) && !(p.milestoneOpened || {})[n]);
}
// Cộng quà của 1 mốc. id cố định theo mốc ('hm_100', 'vm_100') để 2 máy cùng mở lúc mất mạng
// thì khi gộp vẫn chỉ được cộng 1 lần (xem mergeAppData). Trả về quà, hoặc null nếu không mở được.
function openMilestoneGift(days){
  const p = activeProfile();
  if(!readyGiftDays(p).includes(days)) return null;
  const g = milestoneGift(p, days);
  p.milestoneOpened[days] = 1;
  if(g.stars > 0){
    p.stars += g.stars;
    addStarHistory(p, { id:'hm_'+days, type:'gift', dateKey: todayKey(), amount: g.stars, reason: `Hộp quà ${days} ngày to-do`, emoji:'🎁' });
  }
  if(g.title){
    p.vouchers = p.vouchers || [];
    p.vouchers.unshift({ id:'vm_'+days, title: g.title, emoji: g.emoji, cost: 0, status:'unused', redeemedAt: Date.now(), usedAt: null });
  }
  saveAppData();
  return g;
}

let giftBoxDays = null, giftBoxOpening = false;
function showGiftBoxModal(days){
  const b = TODO_STREAK_BADGES.find(x => x.days === days);
  if(!b) return;
  giftBoxDays = days; giftBoxOpening = false;
  new Image().src = giftBoxImg(days, true); // tải trước hình hộp mở để lúc bấm không bị trống
  const img = document.getElementById('giftBoxImg');
  img.src = giftBoxImg(days, false);
  img.className = 'gift-box-img ready';
  document.getElementById('giftBoxTitle').textContent = `Chuỗi ${days} ngày! ${b.emoji}`;
  document.getElementById('giftBoxMsg').innerHTML = `${escapeHtml(activeProfile().name)} nhận huy hiệu <b>${escapeHtml(b.title)}</b> và một hộp quà.`;
  document.getElementById('giftBoxOpenBtn').style.display = '';
  document.getElementById('giftBoxCloseBtn').textContent = 'Để sau';
  document.getElementById('giftBoxModal').classList.add('open');
}
function closeGiftBoxModal(){
  document.getElementById('giftBoxModal').classList.remove('open');
  giftBoxDays = null;
}
function tapGiftBox(){
  if(giftBoxDays === null || giftBoxOpening) return;
  const days = giftBoxDays;
  if(!readyGiftDays(activeProfile()).includes(days)) return;
  giftBoxOpening = true;
  document.getElementById('giftBoxImg').className = 'gift-box-img shaking';
  document.getElementById('giftBoxOpenBtn').style.display = 'none';
  setTimeout(()=> revealGiftBox(days), 700);
}
function revealGiftBox(days){
  if(giftBoxDays !== days) return; // bé đã đóng bảng giữa chừng: hộp vẫn còn nguyên, mở lại sau
  const g = openMilestoneGift(days);
  if(!g){ closeGiftBoxModal(); renderAll(); return; } // vừa được mở ở máy khác
  const p = activeProfile();
  const img = document.getElementById('giftBoxImg');
  img.src = giftBoxImg(days, true);
  img.className = 'gift-box-img opened';
  const next = TODO_STREAK_BADGES.find(x => x.days > days);
  document.getElementById('giftBoxTitle').textContent = 'Quà của con đây!';
  document.getElementById('giftBoxMsg').innerHTML =
    (g.stars > 0 ? `<div class="gift-line">+${g.stars} ⭐</div>` : '') +
    (g.title ? `<div class="gift-line">${g.emoji} ${escapeHtml(g.title)}</div><div class="gift-note">Phiếu đã lưu vào tab 🎫 Phiếu quà</div>` : '') +
    `<div class="gift-note">Tổng: ${p.stars} sao${next ? ` · Hộp tiếp theo: ${next.days} ngày` : ''}</div>`;
  document.getElementById('giftBoxCloseBtn').textContent = 'Tuyệt vời!';
  spawnConfetti();
  renderAll();
}
// Khung hộp quà ở trang To-do: ưu tiên hộp đang chờ mở, không thì hộp của mốc kế tiếp.
function renderGiftFeature(p, streak){
  const el = document.getElementById('giftFeature');
  if(!el) return;
  const ready = readyGiftDays(p);
  if(ready.length){
    el.className = 'gift-feature ready';
    el.innerHTML = `<img src="${giftBoxImg(ready[0], false)}" alt="Hộp quà">
      <div class="gift-feature-info"><div class="gift-feature-title">Hộp quà ${ready[0]} ngày</div>
      <button type="button" class="gift-open-btn" id="giftFeatureBtn">Mở quà</button></div>`;
    const btn = document.getElementById('giftFeatureBtn');
    if(btn) btn.addEventListener('click', ()=> showGiftBoxModal(ready[0]));
    return;
  }
  // Hộp kế tiếp = mốc CHƯA mở đầu tiên lớn hơn chuỗi hiện tại. Đứt chuỗi thì các mốc đã mở
  // không còn quà, nên bỏ qua để không hứa nhầm với bé.
  const next = TODO_STREAK_BADGES.find(b => streak < b.days && !(p.milestoneOpened || {})[b.days]);
  if(!next){ el.className = 'gift-feature'; el.innerHTML = ''; return; }
  const pct = Math.round(streak / next.days * 100);
  el.className = 'gift-feature';
  el.innerHTML = `<img src="${giftBoxImg(next.days, false)}" alt="Hộp quà">
    <div class="gift-feature-info"><div class="gift-feature-title">Hộp quà ${next.days} ngày</div>
    <div class="gift-feature-sub">Còn <b>${next.days - streak} ngày</b> nữa</div>
    <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div></div>`;
}

/* ---------- Thú cưng lớn theo mốc to-do ---------- */
// CỐ Ý không phải trò chơi: chỉ là 1 khung hình đứng yên ở trang To-do, không bấm được gì,
// không cho ăn, không thông báo. Xong hết to-do thì thức, chưa xong thì ngủ. Lớn theo mốc
// CAO NHẤT đã đạt (todoBadges, giữ vĩnh viễn) nên đứt chuỗi cũng không bị nhỏ lại.
const PETS = { 'rong': 'Rồng', 'ky-lan': 'Kỳ lân' };
const PET_STAGES = [0, 7, 30, 100, 200, 365];
function petStage(p){ // 1..6
  const best = Math.max(0, ...(p.todoBadges || []));
  return PET_STAGES.filter(n => best >= n).length;
}
function petImg(pet, stage, asleep){
  return `img/pet/${pet}-${stage}${asleep && stage > 1 ? '-ngu' : ''}.webp`; // trứng nguyên chỉ có 1 hình
}
function choosePet(pet){
  if(!PETS_VALID.includes(pet)) return;
  activeProfile().pet = pet;
  saveAppData();
  renderAll();
}
function renderPet(p){
  const el = document.getElementById('petCard');
  if(!el) return;
  if(!p.pet){
    el.className = 'pet-card choose';
    el.innerHTML = `<div class="pet-title">Con muốn nuôi bạn nào?</div>
      <div class="pet-choices">${PETS_VALID.map(k=>`<button type="button" class="pet-choice" data-pet="${k}">
        <img src="${petImg(k, petStage(p), false)}" alt=""><span>${PETS[k]}</span></button>`).join('')}</div>`;
    el.querySelectorAll('[data-pet]').forEach(b=> b.addEventListener('click', ()=> choosePet(b.dataset.pet)));
    return;
  }
  const stage = petStage(p);
  const key = todayKey();
  const list = todosForDate(todayDate());
  const left = list.filter(t=>!isTodoDone(key, t.id)).length;
  const awake = isDayOff(key) || left === 0; // ngày nghỉ / không có to-do: vẫn thức cho vui
  const nextDays = PET_STAGES[stage]; // undefined khi đã lớn hết
  const mood = awake ? (list.length && !isDayOff(key) ? 'Vui quá, con làm xong hết rồi!' : 'Hôm nay được nghỉ!')
                     : `Đang ngủ. Còn ${left} việc nữa là thức dậy`;
  el.className = 'pet-card' + (awake ? ' awake' : '');
  el.innerHTML = `<img class="pet-img" src="${petImg(p.pet, stage, !awake)}" alt="${PETS[p.pet]}">
    <div class="pet-info"><div class="pet-title">${PETS[p.pet]} của ${escapeHtml(p.name)}</div>
    <div class="pet-mood">${mood}</div>
    ${nextDays ? `<div class="pet-next">${stage < 3 ? 'Nở thêm' : 'Lớn thêm'} ở mốc ${nextDays} ngày</div>` : ''}</div>`;
}
function renderPetSettings(p){
  document.querySelectorAll('#petTabs .seg-btn').forEach(b=> b.classList.toggle('on', b.dataset.pet === p.pet));
}

/* ---------- Cài đặt hộp quà (Bố/Mẹ) ---------- */
const MILESTONE_SETTINGS_SHOWN = 5;
function milestoneGiftLabel(g){
  return [g.stars > 0 ? `${g.stars} ⭐` : '', g.title ? `${g.emoji} ${escapeHtml(g.title)}` : ''].filter(Boolean).join(' + ');
}
function renderMilestoneSettings(p){
  const el = document.getElementById('settingsMilestoneList');
  if(!el) return;
  const list = TODO_STREAK_BADGES.filter(b => !(p.milestoneOpened || {})[b.days]).slice(0, MILESTONE_SETTINGS_SHOWN);
  el.innerHTML = list.map(b=>`
    <div class="list-item">
      <img class="gift-thumb" src="${giftBoxImg(b.days, false)}" alt="">
      <div class="info"><div class="t">${b.days} ngày</div><div class="s">${milestoneGiftLabel(milestoneGift(p, b.days))}</div></div>
      <button class="icon-btn" onclick="openMilestoneModal(${b.days})">✏️</button>
    </div>`).join('');
}
let editingMilestoneDays = null;
function openMilestoneModal(days){
  editingMilestoneDays = days;
  const g = milestoneGift(activeProfile(), days);
  document.getElementById('milestoneModalTitle').textContent = `Hộp quà ${days} ngày`;
  document.getElementById('milestoneStarsInput').value = g.stars;
  document.getElementById('milestoneTitleInput').value = g.title;
  renderEmojiPicker('milestoneEmojiPicker', 'reward', g.emoji, 'milestoneEmojiInput');
  document.getElementById('milestoneEmojiInput').value = g.emoji;
  document.getElementById('milestoneModal').classList.add('open');
}
function closeMilestoneModal(){ document.getElementById('milestoneModal').classList.remove('open'); }
function saveMilestoneModal(){
  const raw = document.getElementById('milestoneStarsInput').value.trim() || '0';
  if(!/^\d{1,3}$/.test(raw)){ alert('Nhập số sao từ 0 đến 999 nhé!'); return; }
  const stars = parseInt(raw, 10);
  const title = document.getElementById('milestoneTitleInput').value.trim();
  if(!stars && !title){ alert('Hộp quà cần có sao hoặc một phiếu quà nhé!'); return; }
  const p = activeProfile();
  if((p.milestoneOpened || {})[editingMilestoneDays]){ closeMilestoneModal(); alert('Bé vừa mở hộp quà này rồi, không sửa được nữa.'); renderAll(); return; }
  p.milestoneGifts[editingMilestoneDays] = { stars, title, emoji: document.getElementById('milestoneEmojiInput').value || '🎁' };
  saveAppData();
  closeMilestoneModal();
  renderAll();
}
function renderTodoBadges(p, streak){
  const el = document.getElementById('todoBadgeList');
  if(!el) return;
  const earned = p.todoBadges || [];
  const nextLocked = TODO_STREAK_BADGES.filter(b => !earned.includes(b.days)).slice(0, LOCKED_BADGES_SHOWN);
  el.innerHTML = TODO_STREAK_BADGES.filter(b => earned.includes(b.days) || nextLocked.includes(b)).map(b=>{
    const unlocked = earned.includes(b.days);
    const label = unlocked ? b.title : `Đạt chuỗi ${b.days} ngày để mở khoá "${b.title}"`;
    return `<div class="todo-badge-chip ${unlocked?'unlocked':'locked'}" title="${escapeHtml(label)}">
      <span class="todo-badge-emoji">${unlocked ? b.emoji : '🔒'}</span>
      <span class="todo-badge-days">${b.days} ngày</span>
    </div>`;
  }).join('');

  const badgeEl = document.getElementById('todoStreakBadge');
  if(streak > 0){
    badgeEl.textContent = `🔥 ${streak}`;
    badgeEl.style.display = 'inline-flex';
  } else {
    badgeEl.style.display = 'none';
  }

  const freezeEl = document.getElementById('todoFreezeBadge');
  if(freezeEl){
    const count = p.streakFreezes || 0;
    freezeEl.textContent = `${STREAK_FREEZE_EMOJI} ${count}`;
    freezeEl.style.display = count > 0 ? 'inline-flex' : 'none';
  }

  renderGiftFeature(p, streak);
}
function nextReward(p){
  p = p || activeProfile();
  const sorted = [...p.rewards].sort((a,b)=>a.threshold-b.threshold);
  return sorted.find(r => p.stars < r.threshold) || null;
}

function addStarHistory(p, entry){
  p.starHistory = p.starHistory || [];
  p.starHistory.unshift(Object.assign({ id: uid('h'), at: Date.now() }, entry));
}
function removeCompleteStarHistory(p, dateKey){
  p.starHistory = p.starHistory || [];
  const idx = p.starHistory.findIndex(h=>h.type==='complete' && h.dateKey===dateKey);
  if(idx > -1) p.starHistory.splice(idx, 1);
}

// Đối chiếu lại sao của 1 NGÀY BẤT KỲ với tình trạng "đã xong hết việc" HIỆN TẠI
// của ngày đó — dùng cho cả lúc bé tick/bỏ tick hôm nay, lúc Bố/Mẹ sửa danh sách
// việc (thêm/sửa/xoá) trong Cài đặt, VÀ lúc Bố/Mẹ sửa lại lịch sử ngày cũ (xem
// toggleTaskForDate()). Trước đây chỉ toggleTask() mới kiểm tra lại, nên có kẽ
// hở: bé tự sửa lịch 1 việc để bớt số việc hôm nay, tick hết, được cộng sao —
// sau đó Bố/Mẹ phát hiện và sửa lại lịch như cũ (KHÔNG qua toggleTask), sao đã
// cộng sai vẫn còn nguyên vì không có gì đối chiếu lại. Gọi hàm này sau mỗi
// thay đổi có thể ảnh hưởng tới việc "đã xong hết chưa" để tự thu hồi/cộng lại
// cho đúng. Trả về 'awarded' | 'revoked' | null.
function reconcileStarForDate(dateKey){
  const p = activeProfile();
  const { done, total } = progressFor(dateFromKey(dateKey));
  const hadStarBefore = !!p.starDays[dateKey];
  const nowComplete = total > 0 && done === total && !isDayOff(dateKey); // ngày nghỉ không tính sao
  if(nowComplete && !hadStarBefore){
    p.starDays[dateKey] = true;
    p.stars += 1;
    addStarHistory(p, { type:'complete', dateKey, amount:1, reason:'Hoàn thành hết việc trong ngày', emoji:'✅' });
    return 'awarded';
  }
  // Sao đã tiêu mất rồi thì KHÔNG thu hồi được: nếu vẫn xoá dấu "đã nhận sao" thì bỏ tick
  // rồi tick lại sẽ được cộng thêm sao mới, lặp bao nhiêu lần cũng được.
  if(hadStarBefore && !nowComplete && p.stars < 1) return null;
  if(hadStarBefore && !nowComplete){
    delete p.starDays[dateKey];
    p.stars = Math.max(0, p.stars - 1);
    removeCompleteStarHistory(p, dateKey);
    return 'revoked';
  }
  return null;
}
function reconcileTodayStar(){
  return reconcileStarForDate(todayKey());
}

function toggleTask(taskId){
  if(checkDayRollover()) return;
  const key = todayKey();
  if(isDayOff(key)) return; // ngày nghỉ: không cho tick, không tính sao (UI cũng đã ẩn checkbox)
  const wasDone = isDone(key, taskId);
  setDone(key, taskId, !wasDone);
  const result = reconcileTodayStar();
  saveAppData();
  renderAll();
  if(result === 'awarded') celebrate();
}

// Bố/Mẹ sửa lại checklist của 1 NGÀY CŨ (VD bé quên tick hôm qua) — cần mã PIN,
// xem requestToggleTaskForDate(). Không hiện modal ăn mừng (celebrate() dùng chữ
// "hôm nay" nên không hợp khi sửa ngày khác) — chỉ âm thầm cập nhật lại lưới.
function toggleTaskForDate(taskId, dateKey){
  const wasDone = isDone(dateKey, taskId);
  setDone(dateKey, taskId, !wasDone);
  reconcileStarForDate(dateKey);
  saveAppData();
  renderAll();
}
function requestToggleTaskForDate(taskId, dateKey){
  const proceed = () => toggleTaskForDate(taskId, dateKey);
  if(!appData.parentPin){ openPinSetupModal(proceed); } else { openPinVerifyModal(proceed); }
}

// Tự động tick các việc trong checklist chính có icon HOMEWORK_LINK_EMOJI (🎒) —
// gọi khi bé vừa THÊM MỚI (không phải sửa) 1 bài tập về nhà. Chỉ tick thêm, không
// tự bỏ tick lại nếu sau đó bé xoá bớt bài tập đã ghi — giữ đúng tinh thần tự giác,
// không phạt ngược. Chỉ thay đổi state trong bộ nhớ (không tự lưu/không tự mở
// modal ăn mừng) — nơi gọi (saveHomeworkModal) toàn quyền quyết định thời điểm.
// Trả về true nếu vừa khiến bé đạt đủ sao hôm nay (để nơi gọi tự quyết định có
// celebrate() hay không).
function autoTickHomeworkLinkedTasks(){
  const key = todayKey();
  if(isDayOff(key)) return false; // ngày nghỉ: không tick, không tính sao
  const linked = tasksForDate(todayDate()).filter(t => t.emoji === HOMEWORK_LINK_EMOJI && !isDone(key, t.id));
  if(!linked.length) return false;
  linked.forEach(t => setDone(key, t.id, true));
  return reconcileTodayStar() === 'awarded';
}

function showNotifyModal(opts){
  document.getElementById('celebrateIcon').textContent = opts.icon || '🎉';
  document.getElementById('celebrateTitle').textContent = opts.title || 'Chúc mừng!';
  document.getElementById('celebrateMsg').innerHTML = opts.html || '';
  document.getElementById('celebrateModal').classList.add('open');
  if(opts.confetti) spawnConfetti();
}

function celebrate(){
  const p = activeProfile();
  const nr = nextReward();
  const html = `${escapeHtml(p.name)} vừa hoàn thành hết việc hôm nay!<br><b>+1 ⭐ (tổng ${p.stars} sao)</b>` +
    (nr ? `<br><span style="font-size:13px;color:var(--muted)">Còn ${Math.max(0, nr.threshold-p.stars)} sao nữa để nhận "${nr.emoji} ${escapeHtml(nr.title)}"</span>` : `<br><span style="font-size:13px;color:var(--muted)">Đã đạt hết các mốc thưởng! 🎉</span>`);
  showNotifyModal({ icon:'🎉', title:'Chúc mừng!', html, confetti:true });
}
function celebrateGift(p, amount, emoji, reason){
  const nr = nextReward(p);
  const html = `${emoji} ${escapeHtml(p.name)} được Bố/Mẹ tặng <b>${amount} ⭐</b>!<br>Lý do: <b>${escapeHtml(reason)}</b><br><b>Tổng: ${p.stars} sao</b>` +
    (nr ? `<br><span style="font-size:13px;color:var(--muted)">Còn ${Math.max(0, nr.threshold-p.stars)} sao nữa để nhận "${nr.emoji} ${escapeHtml(nr.title)}"</span>` : `<br><span style="font-size:13px;color:var(--muted)">Đã đạt hết các mốc thưởng! 🎉</span>`);
  showNotifyModal({ icon:'🎉', title:'Chúc mừng!', html, confetti:true });
}
function celebrateDeduct(p, amount, emoji, reason){
  const html = `${emoji} ${escapeHtml(p.name)} bị thu hồi <b>${amount} ⭐</b>.<br>Lý do: <b>${escapeHtml(reason)}</b><br><b>Còn lại: ${p.stars} sao</b>`;
  showNotifyModal({ icon:'📋', title:'Đã ghi nhận', html, confetti:false });
}
// Thông báo cho Bố/Mẹ khi sửa/xoá việc trong Cài đặt làm mất hiệu lực 1 sao đã
// cộng trước đó (xem reconcileTodayStar()) — để không bị bất ngờ khi thấy tổng
// số sao tự giảm mà không rõ lý do.
function notifyStarRevoked(){
  const p = activeProfile();
  const html = `Sau khi cập nhật danh sách việc, ${escapeHtml(p.name)} chưa hoàn thành hết việc hôm nay nữa — sao đã cộng trước đó (theo lịch cũ) đã được thu hồi lại.<br><span style="font-size:13px;color:var(--muted)">Còn lại: ${p.stars} sao</span>`;
  showNotifyModal({ icon:'⚠️', title:'Đã thu hồi 1 sao', html, confetti:false });
}
function celebrateRedeem(p, r){
  const html = `${r.emoji} ${escapeHtml(p.name)} đã đổi <b>${r.threshold} ⭐</b> lấy phiếu <b>${escapeHtml(r.title)}</b>!<br><span style="font-size:13px;color:var(--muted)">Phiếu đã lưu vào tab 🎫 Phiếu quà, dùng khi nào cũng được.<br>Còn lại: ${p.stars} sao</span>`;
  showNotifyModal({ icon:'🎉', title:'Đổi thưởng thành công!', html, confetti:true });
}
function spawnConfetti(){
  const wrap = document.getElementById('confettiWrap');
  wrap.innerHTML = '';
  const emojis = ['🎉','⭐','🎊','✨','🏆'];
  for(let i=0;i<24;i++){
    const el = document.createElement('div');
    el.className = 'confetti-piece';
    el.textContent = emojis[Math.floor(Math.random()*emojis.length)];
    el.style.left = Math.random()*100 + 'vw';
    el.style.animationDuration = (2 + Math.random()*1.5) + 's';
    el.style.animationDelay = (Math.random()*0.4) + 's';
    wrap.appendChild(el);
  }
  setTimeout(()=>{ wrap.innerHTML=''; }, 3200);
}

/* ---------- Core logic: Bài tập về nhà ---------- */
function subjectInfo(key){
  return SUBJECT_CHOICES.find(s=>s.key===key) || SUBJECT_CHOICES[SUBJECT_CHOICES.length-1];
}
// Sắp xếp 1 danh sách bài tập (không phụ thuộc activeProfile — dùng chung được
// cho cả danh sách chính lẫn danh sách quá hạn): chưa làm lên trước (theo hạn
// nộp gần nhất/quá hạn lâu nhất trước), đã xong xuống cuối.
function sortHomeworkList(list){
  const out = [...(list || [])];
  out.sort((a,b)=>{
    if((a.status==='done') !== (b.status==='done')) return a.status==='done' ? 1 : -1;
    return (a.dueDate||'').localeCompare(b.dueDate||'');
  });
  return out;
}
function homeworkDueLabel(dueDate){
  const key = todayKey();
  if(dueDate < key){
    const days = Math.round((dateFromKey(key) - dateFromKey(dueDate)) / 86400000);
    return { text:`⏰ Quá hạn ${days} ngày (${fmtDateShort(dueDate)})`, cls:'overdue' };
  }
  if(dueDate === key) return { text:'Hạn nộp: Hôm nay', cls:'today' };
  if(dueDate === toKey(addDays(todayDate(),1))) return { text:'Hạn nộp: Ngày mai', cls:'soon' };
  return { text:`Hạn nộp: ${fmtDateShort(dueDate)}`, cls:'' };
}
// Dọn các bài thuộc THÁNG TRƯỚC (an toàn thêm cho trường hợp app mở xuyên qua
// nửa đêm/qua tháng mà không tải lại trang — bình thường normalizeAppData() lúc
// khởi động đã lo việc này). Bài quá hạn NHƯNG vẫn trong tháng này thì giữ lại.
function purgeStaleHomework(p){
  p = p || activeProfile();
  const before = (p.homework||[]).length;
  p.homework = (p.homework||[]).filter(h => monthKeyOf(h.dueDate) >= monthKeyOf(todayKey()));
  return p.homework.length !== before;
}
function toggleHomeworkDone(id){
  const p = activeProfile();
  const hw = (p.homework||[]).find(h=>h.id===id);
  if(!hw) return;
  hw.status = hw.status==='done' ? 'pending' : 'done';
  hw.doneAt = hw.status==='done' ? Date.now() : null;
  saveAppData();
  renderHomeworkPage();
}
function deleteHomeworkItem(id){
  if(!confirm('Xoá bài tập này?')) return;
  const p = activeProfile();
  p.homework = p.homework.filter(h=>h.id!==id);
  saveAppData();
  renderHomeworkPage();
}

// HTML 1 dòng bài tập — dùng chung cho cả danh sách chính lẫn card "⚠️ Quá hạn".
function homeworkRowHtml(h){
  const s = subjectInfo(h.subject);
  const done = h.status === 'done';
  const due = homeworkDueLabel(h.dueDate);
  return `
    <div class="homework-item ${done?'done':''}">
      <div class="checkbox hw-checkbox ${done?'checked':''}" onclick="toggleHomeworkDone('${h.id}')">${done?'✓':''}</div>
      <div class="emoji">${s.emoji}</div>
      <div class="info">
        <div class="t ${done?'strike':''}">${escapeHtml(s.name)} — ${escapeHtml(h.title)}</div>
        ${h.note ? `<div class="hw-note">${escapeHtml(h.note)}</div>` : ''}
        <div class="hw-due ${done?'':due.cls}">${done ? '✅ Đã xong' : due.text}</div>
      </div>
      <button class="icon-btn" onclick="openHomeworkModal('${h.id}')">✏️</button>
      <button class="icon-btn danger" onclick="deleteHomeworkItem('${h.id}')">🗑️</button>
    </div>
  `;
}

// Bảng tổng hợp lịch học thêm cả tuần (Thứ 2 -> CN) — lịch cố định lặp lại hàng
// tuần nên hiện luôn cả tuần theo mẫu, không cần chọn theo ngày cụ thể như
// homework. Dùng chung cho trang "Lịch học" (page-homework).
function renderClassScheduleCard(){
  const el = document.getElementById('classScheduleList');
  if(!el) return;
  const orderedDays = [1,2,3,4,5,6,0]; // Thứ 2 -> CN
  const rows = orderedDays.map(wd=>{
    const list = classesForWeekday(wd);
    if(list.length === 0) return '';
    const items = list.map(c=>`<span class="class-chip">${c.emoji} ${escapeHtml(c.title)} <b>${fmtClassTime(c)}</b></span>`).join('');
    return `<div class="class-day-row"><div class="class-day-label">${DAY_NAMES_FULL[wd]}</div><div class="class-day-items">${items}</div></div>`;
  }).filter(Boolean).join('');
  el.innerHTML = rows || `<div class="empty-state" style="padding:12px 0">Chưa có lịch học thêm nào. Vào Cài đặt để thêm nhé!</div>`;
}

function renderHomeworkPage(){
  renderClassScheduleCard();
  const el = document.getElementById('homeworkList');
  if(!el) return;
  const dateEl = document.getElementById('homeworkDate');
  if(dateEl) dateEl.textContent = fmtHuman(todayDate());
  const p = activeProfile();
  if(purgeStaleHomework(p)) saveAppData();

  const todayK = todayKey();
  const all = p.homework || [];
  // Quá hạn: chưa tick xong VÀ đã qua hạn nộp — vẫn tick/sửa/xoá được bình thường.
  const overdueList = sortHomeworkList(all.filter(h => h.status!=='done' && h.dueDate < todayK));
  // Danh sách chính: hạn nộp hôm nay hoặc sắp tới (bài quá hạn tách riêng ở trên).
  const mainList = sortHomeworkList(all.filter(h => h.dueDate >= todayK));

  const overdueCard = document.getElementById('homeworkOverdueCard');
  if(overdueCard){
    if(overdueList.length === 0){
      overdueCard.style.display = 'none';
    } else {
      overdueCard.style.display = 'block';
      document.getElementById('homeworkOverdueTitle').textContent = `⚠️ Quá hạn (${overdueList.length})`;
      document.getElementById('homeworkOverdueList').innerHTML = overdueList.map(homeworkRowHtml).join('');
    }
  }

  // Thống kê tháng này:
  // - "Đã hoàn thành": đếm theo THÁNG BÉ THỰC SỰ TICK XONG (doneAt), không phải
  //   tháng của hạn nộp — vì hạn nộp có thể rơi sang tháng sau (đặc biệt cuối
  //   tháng) dù bé đã làm xong ngay trong tháng này, trước đây đếm nhầm theo
  //   hạn nộp nên bị thiếu (bug user báo cáo).
  // - "Quá hạn": vẫn đếm theo hạn nộp như cũ — bài quá hạn còn tồn tại trong
  //   p.homework chắc chắn có hạn nộp thuộc tháng hiện tại (dữ liệu tháng
  //   trước đã bị purgeStaleHomework/normalizeAppData dọn hết), nên không cần
  //   lọc thêm theo tháng.
  const curMonth = monthKeyOf(todayK);
  const doneThisMonth = all.filter(h => h.status==='done'
    && monthKeyOf(h.doneAt ? toKey(new Date(h.doneAt)) : h.dueDate) === curMonth).length;
  const overdueThisMonth = all.filter(h => h.status!=='done' && h.dueDate < todayK).length;
  const statDoneEl = document.getElementById('homeworkStatDone');
  const statOverdueEl = document.getElementById('homeworkStatOverdue');
  if(statDoneEl) statDoneEl.textContent = doneThisMonth;
  if(statOverdueEl) statOverdueEl.textContent = overdueThisMonth;

  const mainPendingCount = mainList.filter(h=>h.status!=='done').length;
  const summaryEl = document.getElementById('homeworkSummary');
  if(summaryEl){
    if(mainList.length===0){
      summaryEl.style.display = 'none';
    } else {
      summaryEl.textContent = mainPendingCount===0 ? 'Đã xong hết! 🎉' : `${mainPendingCount} bài chưa làm`;
      summaryEl.style.display = 'flex';
    }
  }
  // Cập nhật badge số trên tab "Bài tập" (và các tab khác) ngay tại đây — đảm bảo
  // badge luôn đúng dù re-render đến từ đâu (tick/sửa/xoá/thêm bài, chuyển tab...).
  updateTabBadges();
  if(mainList.length === 0){
    el.innerHTML = `<div class="empty-state"><span class="big">🎒</span>Chưa có bài tập nào được ghi lại.<br>Bấm "+ Thêm bài tập" để bắt đầu nhé!</div>`;
    return;
  }
  el.innerHTML = mainList.map(homeworkRowHtml).join('');
}

// Đang mở form sửa thì mục đó bị xoá ở máy khác (đồng bộ về) -> báo rồi đóng, không để treo.
function alertItemGone(){ alert('Mục này vừa được xoá ở máy khác rồi nhé!'); renderAll(); }

/* ---------- Homework modal ---------- */
let editingHomeworkId = null;
function renderSubjectPicker(containerId, selected, hiddenInputId){
  const el = document.getElementById(containerId);
  el.innerHTML = SUBJECT_CHOICES.map(s=>`<button type="button" class="subject-chip ${s.key===selected?'sel':''}" data-subject="${s.key}">${s.emoji} ${s.name}</button>`).join('');
  el.querySelectorAll('button').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      el.querySelectorAll('button').forEach(b=>b.classList.remove('sel'));
      btn.classList.add('sel');
      document.getElementById(hiddenInputId).value = btn.dataset.subject;
    });
  });
}
function openHomeworkModal(id){
  editingHomeworkId = id || null;
  const p = activeProfile();
  const h = id ? p.homework.find(x=>x.id===id) : { subject: SUBJECT_CHOICES[0].key, title:'', dueDate: todayKey(), note:'' };
  document.getElementById('homeworkModalTitle').textContent = id ? 'Sửa bài tập' : 'Thêm bài tập mới';
  renderSubjectPicker('homeworkSubjectPicker', h.subject, 'homeworkSubjectInput');
  document.getElementById('homeworkSubjectInput').value = h.subject;
  document.getElementById('homeworkTitleInput').value = h.title;
  document.getElementById('homeworkNoteInput').value = h.note || '';
  setOnceDateValue('homeworkDueDateInput', 'homeworkDueDateBtn', h.dueDate || todayKey());
  document.getElementById('homeworkModal').classList.add('open');
}
function closeHomeworkModal(){ document.getElementById('homeworkModal').classList.remove('open'); }
function saveHomeworkModal(){
  const title = document.getElementById('homeworkTitleInput').value.trim();
  if(!title){ alert('Nhập nội dung bài tập nhé!'); return; }
  const subject = document.getElementById('homeworkSubjectInput').value || SUBJECT_CHOICES[0].key;
  const dueDate = document.getElementById('homeworkDueDateInput').value;
  if(!dueDate){ alert('Chọn hạn nộp nhé!'); return; }
  const p = activeProfile();
  const editing = editingHomeworkId ? p.homework.find(x=>x.id===editingHomeworkId) : null;
  if(editingHomeworkId && !editing){ closeHomeworkModal(); alertItemGone(); return; }
  // Sửa nội dung bài đã quá hạn thì được giữ nguyên hạn cũ, không bắt đổi ngày.
  const keepOldDue = editing && editing.dueDate === dueDate;
  if(dueDate < todayKey() && !keepOldDue){ alert('Chỉ chọn được ngày hôm nay hoặc sau này thôi nhé!'); return; }
  const note = document.getElementById('homeworkNoteInput').value.trim();
  let justEarnedStar = false;
  if(editing){
    const h = editing;
    h.subject = subject; h.title = title; h.dueDate = dueDate; h.note = note;
  } else {
    p.homework.push({ id: uid('hw'), subject, title, dueDate, note, status:'pending', createdAt: Date.now(), doneAt: null });
    // Bé vừa ghi 1 bài tập mới (không tính sửa bài cũ) — tự tick các việc checklist
    // đã gắn "liên kết ghi bài tập về nhà", nếu có.
    justEarnedStar = autoTickHomeworkLinkedTasks();
  }
  saveAppData();
  closeHomeworkModal();
  renderHomeworkPage();
  if(justEarnedStar) celebrate();
}

/* ---------- Render: Today ---------- */
// Widget nhỏ ở đầu trang "Hôm nay" để Bố/Mẹ quan sát nhanh lịch học thêm mà
// không cần vào tận tab "Lịch học": hôm nay có lịch gì (hiện dạng "buổi học
// hôm nay"), và nếu ngày mai có lịch thì báo trước dạng "sắp đến" để chuẩn bị.
function renderTodayClassWidget(){
  const el = document.getElementById('todayClassWidget');
  if(!el) return;
  const today = todayDate();
  const todayList = classesForWeekday(weekdayOf(today));
  const tomorrowList = classesForWeekday(weekdayOf(addDays(today, 1)));

  let html = '';
  if(todayList.length){
    html += `<div class="today-class-card">
      <div class="today-class-title">📅 Lịch học thêm hôm nay</div>
      <div class="class-day-items">${todayList.map(c=>`<span class="class-chip">${c.emoji} ${escapeHtml(c.title)} <b>${fmtClassTime(c)}</b></span>`).join('')}</div>
    </div>`;
  }
  if(tomorrowList.length){
    const label = tomorrowList.map(c=>`${c.emoji} ${escapeHtml(c.title)} lúc ${fmtClassTime(c)}`).join(', ');
    html += `<div class="today-class-upcoming">🔔 Ngày mai có lịch học thêm: ${label}</div>`;
  }
  el.innerHTML = html;
}

function renderToday(){
  const p = activeProfile();
  document.getElementById('todayDate').textContent = fmtHuman(todayDate());
  document.getElementById('starsBadge').textContent = `⭐ ${p.stars}`;
  document.getElementById('greetText').textContent = `Chào ${p.name}! 👋`;
  document.getElementById('switchAvatarToday').textContent = p.avatar;
  renderTodayClassWidget();

  const list = tasksForDate(todayDate());
  const key = todayKey();
  const dayOff = isDayOff(key);
  const { done, total } = progressFor(todayDate());
  const pct = total ? Math.round(done/total*100) : 0;
  const progressFillEl = document.getElementById('progressFill');
  progressFillEl.classList.toggle('dayoff-fill', dayOff);
  if(dayOff){
    progressFillEl.style.width = '100%';
    document.getElementById('progressLabel').textContent = 'Hôm nay là ngày nghỉ';
    document.getElementById('progressPct').textContent = '';
  } else {
    progressFillEl.style.width = pct + '%';
    document.getElementById('progressLabel').textContent = `${done}/${total} việc đã xong`;
    document.getElementById('progressPct').textContent = pct + '%';
  }

  const taskListEl = document.getElementById('taskList');
  taskListEl.innerHTML = '';
  if(dayOff){
    const msg = pickDayOffMessage(DAYOFF_TASK_MESSAGES, key + ':task', p.name);
    taskListEl.innerHTML = `<div class="empty-state"><span class="big">${msg.icon}</span>${escapeHtml(msg.text)}</div>`;
  } else if(list.length === 0){
    taskListEl.innerHTML = `<div class="empty-state"><span class="big">🌤️</span>Hôm nay không có việc nào trong danh sách.<br>Vào Cài đặt để thêm việc nhé!</div>`;
  } else {
    list.forEach(t=>{
      const d = isDone(key, t.id);
      const row = document.createElement('div');
      row.className = 'task' + (d ? ' done' : '');
      row.innerHTML = `
        <div class="emoji">${t.emoji}</div>
        <div class="title ${d?'strike':''}">${escapeHtml(t.title)}</div>
        <div class="checkbox ${d?'checked':''}">${d?'✓':''}</div>
      `;
      row.addEventListener('click', ()=> toggleTask(t.id));
      taskListEl.appendChild(row);
    });
  }

  if(!dayOff && total>0 && done===total){
    document.getElementById('doneCard').style.display = 'block';
  } else {
    document.getElementById('doneCard').style.display = 'none';
  }

  updateTabBadges();
}

function updateTabBadges(){
  const key = todayKey();
  const p = activeProfile();
  const dayOff = isDayOff(key);

  const { done: taskDone, total: taskTotal } = progressFor(todayDate());
  const todayBadge = document.getElementById('tabBadgeToday');
  if(dayOff){
    todayBadge.textContent = '🌴';
    todayBadge.style.display = 'inline-block';
  } else if(taskTotal > 0){
    todayBadge.textContent = `${taskDone}/${taskTotal}`;
    todayBadge.style.display = 'inline-block';
  } else {
    todayBadge.style.display = 'none';
  }

  // Chỉ đếm bài tập ĐANG THỰC SỰ HIỂN THỊ ở trang Bài tập (thẻ "⚠️ Quá hạn" +
  // danh sách chính — cùng tiêu chí lọc với renderHomeworkPage()), KHÔNG dùng
  // p.homework thô. p.homework còn giữ lại cả bài đã xong NHƯNG đã quá hạn nộp
  // (purposely giữ tới hết tháng chỉ để tính thống kê "Đã hoàn thành" trong
  // tháng — xem purgeStaleHomework/renderHomeworkPage) — loại bài này không còn
  // xuất hiện ở đâu trong danh sách nữa (không nằm trong "⚠️ Quá hạn" vì đã
  // xong, cũng không nằm trong danh sách chính vì hạn nộp đã qua), nên trước
  // đây badge bị đếm dư số bài này vào cả tử số lẫn mẫu số (bug user báo cáo:
  // hiện 4/6 dù danh sách chỉ còn đúng 3 bài, 1 bài đã xong).
  const homeworkAll = p.homework || [];
  const homeworkVisible = homeworkAll.filter(h => h.dueDate >= key || h.status !== 'done');
  const homeworkDone = homeworkVisible.filter(h=>h.status==='done').length;
  const homeworkTotal = homeworkVisible.length;
  const homeworkBadge = document.getElementById('tabBadgeHomework');
  if(homeworkTotal > 0){
    homeworkBadge.textContent = `${homeworkDone}/${homeworkTotal}`;
    homeworkBadge.style.display = 'inline-block';
  } else {
    homeworkBadge.style.display = 'none';
  }

  const todoList = todosForDate(todayDate());
  const todoDone = todoList.filter(t=>isTodoDone(key, t.id)).length;
  const todoTotal = todoList.length;
  const todoBadge = document.getElementById('tabBadgeTodo');
  if(dayOff){
    todoBadge.textContent = '🌴';
    todoBadge.style.display = 'inline-block';
  } else if(todoTotal > 0){
    todoBadge.textContent = `${todoDone}/${todoTotal}`;
    todoBadge.style.display = 'inline-block';
  } else {
    todoBadge.style.display = 'none';
  }

  const unusedVouchers = (p.vouchers || []).filter(v=>v.status!=='used').length;
  const voucherBadge = document.getElementById('tabBadgeVoucher');
  if(unusedVouchers > 0){
    voucherBadge.textContent = unusedVouchers;
    voucherBadge.style.display = 'inline-block';
  } else {
    voucherBadge.style.display = 'none';
  }
}

function escapeHtml(s){
  const d = document.createElement('div');
  d.textContent = s;
  return d.innerHTML.replace(/"/g, '&quot;'); // dùng được cả trong thuộc tính title="..."
}

/* ---------- Render: To-do (không bắt buộc) ---------- */
function renderTodoPage(){
  document.getElementById('todoDate').textContent = fmtHuman(todayDate());

  const list = todosForDate(todayDate());
  const key = todayKey();
  const dayOff = isDayOff(key);
  const done = list.filter(t=>isTodoDone(key, t.id)).length;
  const total = list.length;
  const pct = total ? Math.round(done/total*100) : 0;
  const todoFillEl = document.getElementById('todoProgressFill');
  todoFillEl.classList.toggle('dayoff-fill', dayOff);
  if(dayOff){
    todoFillEl.style.width = '100%';
    document.getElementById('todoProgressLabel').textContent = 'Hôm nay là ngày nghỉ';
    document.getElementById('todoProgressPct').textContent = '';
  } else {
    todoFillEl.style.width = pct + '%';
    document.getElementById('todoProgressLabel').textContent = `${done}/${total} việc đã làm`;
    document.getElementById('todoProgressPct').textContent = pct + '%';
  }

  const listEl = document.getElementById('todoList');
  if(dayOff){
    const msg = pickDayOffMessage(DAYOFF_TODO_MESSAGES, key + ':todo', activeProfile().name);
    listEl.innerHTML = `<div class="empty-state"><span class="big">${msg.icon}</span>${escapeHtml(msg.text)}</div>`;
  } else if(list.length === 0){
    listEl.innerHTML = `<div class="empty-state"><span class="big">📝</span>Hôm nay chưa có việc to-do nào.<br>Vào Cài đặt để thêm nhé!</div>`;
  } else {
    listEl.innerHTML = '';
    list.forEach(t=>{
      const d = isTodoDone(key, t.id);
      const row = document.createElement('div');
      row.className = 'task todo-item' + (d ? ' done' : '');
      row.innerHTML = `
        <div class="emoji">${t.emoji}</div>
        <div class="title ${d?'strike':''}">${escapeHtml(t.title)}</div>
        <div class="checkbox todo-checkbox ${d?'checked':''}">${d?'✓':''}</div>
      `;
      row.addEventListener('click', ()=> toggleTodo(t.id));
      listEl.appendChild(row);
    });
  }

  renderTodoBadges(activeProfile(), calcTodoStreak());
  renderPet(activeProfile());
  renderTodoMonthCalendar();
  updateTabBadges();
}

// Tháng đang xem ở lịch theo dõi to-do — mặc định tháng hiện tại, đổi khi bấm
// nút lùi/tiến (xem shiftTodoCalMonth()). Chỉ reset về tháng hiện tại lúc CHUYỂN
// VÀO tab To-do (switchTab()), không reset mỗi lần renderTodoPage() chạy lại
// (VD sau khi tick 1 to-do) — tránh giật ngược về tháng hiện tại khi đang xem
// tháng khác giữa chừng.
let todoCalViewYear = todayDate().getFullYear();
let todoCalViewMonth = todayDate().getMonth(); // 0-11
function resetTodoCalToCurrentMonth(){
  const today = todayDate();
  todoCalViewYear = today.getFullYear();
  todoCalViewMonth = today.getMonth();
}
function shiftTodoCalMonth(delta){
  todoCalViewMonth += delta;
  if(todoCalViewMonth < 0){ todoCalViewMonth = 11; todoCalViewYear--; }
  else if(todoCalViewMonth > 11){ todoCalViewMonth = 0; todoCalViewYear++; }
  renderTodoMonthCalendar();
}
function renderTodoMonthCalendar(){
  const today = todayDate();
  const year = todoCalViewYear;
  const month = todoCalViewMonth; // 0-11
  const todayKey_ = todayKey();
  const isCurrentMonth = year === today.getFullYear() && month === today.getMonth();

  document.getElementById('todoCalTitle').textContent = `🗓️ Tháng ${month + 1}/${year}`;
  const nextBtn = document.getElementById('todoCalNextBtn');
  if(nextBtn) nextBtn.disabled = isCurrentMonth; // không cho xem tháng tương lai (chưa có dữ liệu)

  const headEl = document.getElementById('todoCalHead');
  headEl.innerHTML = ['T2','T3','T4','T5','T6','T7','CN'].map(l=>`<div>${l}</div>`).join('');

  const firstOfMonth = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const wdFirst = weekdayOf(firstOfMonth); // 0=CN..6=T7
  const leadingBlanks = (wdFirst + 6) % 7; // convert to Monday-start offset

  const cells = [];
  for(let i=0; i<leadingBlanks; i++) cells.push(null);
  for(let day=1; day<=daysInMonth; day++) cells.push(new Date(year, month, day));

  const gridEl = document.getElementById('todoCalGrid');
  gridEl.innerHTML = cells.map(d=>{
    if(!d) return `<div class="month-cal-cell empty"></div>`;
    const key = toKey(d);
    const isFuture = d > today && key !== todayKey_;
    const isToday = key === todayKey_;
    const off = isDayOff(key);
    const frozen = !off && !!(activeProfile().frozenDays && activeProfile().frozenDays[key]);
    const done = !isFuture && !off && !frozen && isTodoDayComplete(key) === true;
    let cls = 'month-cal-cell' + (isToday ? ' today' : '') + (done ? ' done' : '') + (off ? ' dayoff' : '') + (frozen ? ' frozen' : '');
    const label = off ? 'Ngày nghỉ' : (frozen ? 'Đã dùng ❄️ giữ streak' : `${pad(d.getDate())}/${pad(month+1)}`);
    return `<div class="${cls}" data-key="${key}" title="${label}">${off ? '🌴' : (frozen ? STREAK_FREEZE_EMOJI : (done ? '✅' : d.getDate()))}</div>`;
  }).join('');
  gridEl.querySelectorAll('[data-key]').forEach(cell=>{
    cell.addEventListener('click', ()=> openTodoDayDetail(cell.dataset.key));
  });
}

function dateFromKey(key){
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}
function openTodoDayDetail(key){
  const d = dateFromKey(key);
  const list = todosForDate(d);
  const isPast = key < todayKey(); // chỉ ngày ĐÃ QUA mới cho Bố/Mẹ sửa lại, không tính hôm nay
  document.getElementById('todoDayDetailTitle').textContent = `📝 ${fmtHuman(d)}`;
  const hintEl = document.getElementById('todoDayDetailHint');
  const listEl = document.getElementById('todoDayDetailList');
  if(isDayOff(key)){
    if(hintEl) hintEl.style.display = 'none';
    listEl.innerHTML = `<div class="empty-state" style="padding:12px 0"><span class="big">🌴</span>Ngày nghỉ — bé không cần làm to-do ngày này.</div>`;
    document.getElementById('todoDayDetailModal').classList.add('open');
    return;
  }
  if(hintEl) hintEl.style.display = (isPast && list.length > 0) ? 'block' : 'none';
  if(list.length === 0){
    listEl.innerHTML = `<div class="empty-state" style="padding:12px 0">Ngày này không có to-do nào.</div>`;
  } else {
    listEl.innerHTML = list.map(t=>{
      const done = isTodoDone(key, t.id);
      return `<div class="task todo-item ${done?'done':''}" data-todo-id="${t.id}" style="cursor:${isPast?'pointer':'default'}">
        <div class="emoji">${t.emoji}</div>
        <div class="title ${done?'strike':''}">${escapeHtml(t.title)}</div>
        <div class="checkbox todo-checkbox ${done?'checked':''}">${done?'✓':''}</div>
      </div>`;
    }).join('');
    if(isPast){
      listEl.querySelectorAll('[data-todo-id]').forEach(row=>{
        row.addEventListener('click', ()=> requestToggleTodoForDate(row.dataset.todoId, key));
      });
    }
  }
  document.getElementById('todoDayDetailModal').classList.add('open');
}

// Bố/Mẹ sửa lại to-do của 1 NGÀY CŨ (VD bé quên tick hôm qua) — cần mã PIN.
// Sửa ngày cũ có thể ảnh hưởng chuỗi/huy hiệu hiện tại nên tính lại đầy đủ,
// giống hệt luồng toggleTodo() của hôm nay.
function toggleTodoForDate(todoId, dateKey){
  const p = activeProfile();
  const wasDone = isTodoDone(dateKey, todoId);
  setTodoDone(dateKey, todoId, !wasDone);
  lockTodoDayComplete(dateKey);
  // Nếu sửa xong khiến ngày này tự nó đã hoàn thành hết to-do, không cần dùng ❄️
  // để "cứu" ngày đó nữa — hoàn lại vật phẩm cho bé.
  if(p.frozenDays && p.frozenDays[dateKey] && p.todoCompleteDays[dateKey] === true){
    delete p.frozenDays[dateKey];
    p.streakFreezes = (p.streakFreezes || 0) + 1;
  }
  saveAppData();
  checkTodoBadges(p, calcTodoStreak());
  applyStreakFreezes();
  openTodoDayDetail(dateKey);
  renderAll();
}
function requestToggleTodoForDate(todoId, dateKey){
  const proceed = () => toggleTodoForDate(todoId, dateKey);
  if(!appData.parentPin){ openPinSetupModal(proceed); } else { openPinVerifyModal(proceed); }
}

// Tuần đang xem ở Bảng theo dõi tuần (Stats) — lệch so với tuần hiện tại theo
// SỐ TUẦN (0 = tuần này, -1 = tuần trước...). Cùng pattern với todoCalViewYear/
// Month: chỉ reset về tuần hiện tại lúc CHUYỂN VÀO trang Stats (switchTab()),
// không reset mỗi lần renderStats() chạy lại.
let statsWeekOffset = 0;
function resetStatsWeekToCurrent(){ statsWeekOffset = 0; }
function shiftStatsWeek(delta){
  statsWeekOffset = Math.min(0, statsWeekOffset + delta); // không cho xem tuần tương lai
  renderStats();
}

/* ---------- Render: Stats ---------- */
function renderStats(){
  const p = activeProfile();
  document.getElementById('statsProfileName').textContent = `${p.avatar} Thống kê ${p.name}`;
  const today = todayDate();
  const weekStart = startOfWeek(addDays(today, statsWeekOffset * 7));
  const weekDays = [0,1,2,3,4,5,6].map(i => addDays(weekStart, i));
  const todayKey_ = todayKey();

  document.getElementById('statsWeekTitle').textContent =
    `📅 ${pad(weekDays[0].getDate())}/${pad(weekDays[0].getMonth()+1)} - ${pad(weekDays[6].getDate())}/${pad(weekDays[6].getMonth()+1)}`;
  const nextBtn = document.getElementById('statsWeekNextBtn');
  if(nextBtn) nextBtn.disabled = statsWeekOffset === 0; // không cho xem tuần tương lai (chưa có dữ liệu)

  // Week grid
  const theadRow = document.getElementById('weekHead');
  theadRow.innerHTML = '<th></th>' + weekDays.map(d=>`<th>${DAY_NAMES[weekdayOf(d)]}<br>${pad(d.getDate())}</th>`).join('');

  const tbody = document.getElementById('weekBody');
  tbody.innerHTML = '';
  // Chỉ hiện việc có lịch trong tuần đang xem (việc "1 lần" của tuần khác thì ẩn).
  const weekTasks = p.tasks.filter(t => weekDays.some(d => isTaskOnDate(t, d)));
  weekTasks.forEach(t=>{
    const tr = document.createElement('tr');
    let cells = `<td class="taskname" title="${escapeHtml(t.title)}">${t.emoji} ${escapeHtml(t.title)}</td>`;
    weekDays.forEach(d=>{
      const key = toKey(d);
      const isFuture = d > today;
      const scheduled = isTaskOnDate(t, d);
      const off = isDayOff(key);
      // Chỉ cho Bố/Mẹ sửa lại NGÀY ĐÃ QUA (không phải hôm nay — hôm nay bé tự
      // tick ở tab Checklist như bình thường, không cần PIN).
      const editable = !off && scheduled && !isFuture && key !== todayKey_;
      let mark = '';
      if(off){
        mark = '<span class="mark" title="Ngày nghỉ">🌴</span>';
      } else if(!scheduled){
        mark = '<span class="mark" style="color:#ccc">–</span>';
      } else if(isFuture && key !== todayKey_){
        mark = '<span class="mark" style="color:#ddd">·</span>';
      } else if(isDone(key, t.id)){
        mark = '<span class="mark">✅</span>';
      } else {
        mark = '<span class="mark">❌</span>';
      }
      cells += editable
        ? `<td class="editable-cell" data-task-id="${t.id}" data-date-key="${key}">${mark}</td>`
        : `<td>${mark}</td>`;
    });
    tr.innerHTML = cells;
    tbody.appendChild(tr);
  });
  tbody.querySelectorAll('.editable-cell').forEach(td=>{
    td.addEventListener('click', ()=> requestToggleTaskForDate(td.dataset.taskId, td.dataset.dateKey));
  });

  // Missed days this week (days up to today with total>0 and done<total)
  const missDaysEl = document.getElementById('missDays');
  const missedDays = weekDays.filter(d => d <= today && !isDayOff(toKey(d))).filter(d=>{
    const { done, total } = progressFor(d);
    return total>0 && done<total;
  });
  if(missedDays.length===0){
    missDaysEl.innerHTML = `<div class="empty-state" style="padding:12px 0"><span class="big">🎉</span>Tuần này chưa có ngày nào bỏ sót!</div>`;
  } else {
    missDaysEl.innerHTML = missedDays.map(d=>{
      const { done, total } = progressFor(d);
      return `<div class="miss-item"><span>${fmtHuman(d)}</span><span class="count">${done}/${total}</span></div>`;
    }).join('');
  }

  // Việc còn thiếu trong tuần: per task, count of scheduled-but-missed days up to today
  const missTasksEl = document.getElementById('missTasks');
  const rows = weekTasks.map(t=>{
    let missed = 0;
    weekDays.filter(d=>d<=today && !isDayOff(toKey(d))).forEach(d=>{
      if(isTaskOnDate(t, d) && !isDone(toKey(d), t.id)) missed++;
    });
    return { t, missed };
  }).filter(r=>r.missed>0).sort((a,b)=>b.missed-a.missed);

  if(rows.length===0){
    missTasksEl.innerHTML = `<div class="empty-state" style="padding:12px 0"><span class="big">👏</span>Không còn việc nào thiếu trong tuần!</div>`;
  } else {
    missTasksEl.innerHTML = rows.map(r=>`
      <div class="miss-item"><span>${r.t.emoji} ${escapeHtml(r.t.title)}</span><span class="count">thiếu ${r.missed} ngày</span></div>
    `).join('');
  }

  document.getElementById('statsStars').textContent = `⭐ ${p.stars}`;
}

/* ---------- Render: History (Lịch sử nhận sao) ---------- */
function renderHistory(){
  const p = activeProfile();
  document.getElementById('historyProfileName').textContent = `Lịch sử nhận sao của ${p.name} ${p.avatar}`;
  document.getElementById('historyStars').textContent = `⭐ ${p.stars}`;

  const hist = (p.starHistory || []).slice().sort((a,b)=>(b.at||0)-(a.at||0));
  const completeTotal = hist.filter(h=>h.type==='complete').reduce((s,h)=>s+h.amount,0);
  const giftTotal = hist.filter(h=>h.type==='gift').reduce((s,h)=>s+h.amount,0);
  const deductTotal = hist.filter(h=>h.type==='deduct').reduce((s,h)=>s+Math.abs(h.amount),0);
  const redeemTotal = Math.abs(hist.filter(h=>h.type==='redeem').reduce((s,h)=>s+h.amount,0));
  document.getElementById('historySummary').innerHTML = `
    <div class="history-summary-item"><span>✅ Tự hoàn thành việc</span><b>${completeTotal} ⭐</b></div>
    <div class="history-summary-item"><span>🎁 Được Bố/Mẹ tặng</span><b>${giftTotal} ⭐</b></div>
    <div class="history-summary-item"><span>⚠️ Bị thu hồi</span><b>${deductTotal} ⭐</b></div>
    <div class="history-summary-item"><span>🏆 Đã đổi thưởng</span><b>${redeemTotal} ⭐</b></div>
  `;

  const listEl = document.getElementById('historyList');
  if(hist.length === 0){
    listEl.innerHTML = `<div class="empty-state"><span class="big">📜</span>Chưa có lịch sử nhận sao nào.</div>`;
  } else {
    listEl.innerHTML = hist.map(h=>{
      const dt = new Date(h.at || 0);
      const dateStr = isNaN(dt.getTime()) ? '' : `${pad(dt.getDate())}/${pad(dt.getMonth()+1)}`;
      const badgeClassByType = { complete:'complete', gift:'complete', deduct:'deduct', redeem:'redeem' };
      const badgeClass = 'history-badge ' + (badgeClassByType[h.type] || 'complete');
      const defaultEmoji = { complete:'✅', gift:'🎁', deduct:'⚠️', redeem:'🏆' }[h.type] || '⭐';
      const sign = h.amount > 0 ? '+' : '';
      return `
        <div class="history-item">
          <div class="history-emoji">${h.emoji || defaultEmoji}</div>
          <div class="history-info">
            <div class="history-reason">${escapeHtml(h.reason || '')}</div>
            <div class="history-date">${dateStr}</div>
          </div>
          <div class="${badgeClass}">${sign}${h.amount} ⭐</div>
        </div>
      `;
    }).join('');
  }
}

/* ---------- Render: Settings ---------- */
const EMOJI_CHOICES_TASK = flattenEmojiSet('task');
const EMOJI_CHOICES_CLASS = flattenEmojiSet('cls');
const EMOJI_CHOICES_REWARD = flattenEmojiSet('reward');

// Card gập/mở ở trang Cài đặt (checklist/to-do/mốc thưởng) — bấm vào tiêu đề để
// mở/đóng, tránh trang dài lê thê khi có nhiều mục (VD ~20 việc/bé). Trạng thái
// chỉ là class CSS trên phần tử tĩnh trong index.html (không bị renderSettings()
// đụng tới), nên tự giữ nguyên qua các lần re-render (thêm/sửa/xoá 1 mục bên
// trong không làm card tự đóng lại) — chỉ mất khi tải lại trang.
function toggleSettingsCard(id){
  const card = document.getElementById(id);
  if(card) card.classList.toggle('open');
}

function renderSettings(){
  const p = activeProfile();
  document.getElementById('settingsProfileLabel').textContent = `Đang chỉnh sửa cho: ${p.avatar} ${p.name}`;
  document.getElementById('childNameInput').value = p.name;

  const taskListEl = document.getElementById('settingsTaskList');
  const taskItemHtml = (t) => `
    <div class="list-item">
      <div class="emoji">${t.emoji}</div>
      <div class="info">
        <div class="t">${escapeHtml(t.title)}</div>
        <div class="s">${taskScheduleLabel(t)}${t.emoji === HOMEWORK_LINK_EMOJI ? ' · 🔗 tự tick theo bài tập' : ''}</div>
      </div>
      <button class="icon-btn" onclick="openTaskModal('${t.id}')">✏️</button>
      <button class="icon-btn danger" onclick="deleteTask('${t.id}')">🗑️</button>
    </div>
  `;
  const taskTodayK = todayKey();
  const activeTasks = p.tasks.filter(t => !t.onceDate || t.onceDate >= taskTodayK);
  taskListEl.innerHTML = activeTasks.map(taskItemHtml).join('') || `<div class="empty-state">Chưa có việc nào.</div>`;

  const todoListEl = document.getElementById('settingsTodoList');
  const todoItemHtml = (t) => `
    <div class="list-item">
      <div class="emoji">${t.emoji}</div>
      <div class="info">
        <div class="t">${escapeHtml(t.title)}</div>
        <div class="s">${todoScheduleLabel(t)}</div>
      </div>
      <button class="icon-btn" onclick="openTodoModal('${t.id}')">✏️</button>
      <button class="icon-btn danger" onclick="deleteTodoItem('${t.id}')">🗑️</button>
    </div>
  `;
  const todayK = todayKey();
  const activeTodos = p.todos.filter(t => !t.onceDate || t.onceDate >= todayK);
  todoListEl.innerHTML = activeTodos.map(todoItemHtml).join('') || `<div class="empty-state">Chưa có việc to-do nào.</div>`;

  const classListEl = document.getElementById('settingsClassList');
  const classes = [...(p.extraClasses||[])].sort((a,b)=> a.startTime.localeCompare(b.startTime));
  classListEl.innerHTML = classes.map(c=>`
    <div class="list-item">
      <div class="emoji">${c.emoji}</div>
      <div class="info">
        <div class="t">${escapeHtml(c.title)}</div>
        <div class="s">${classScheduleLabel(c)}</div>
      </div>
      <button class="icon-btn" onclick="openClassModal('${c.id}')">✏️</button>
      <button class="icon-btn danger" onclick="deleteClass('${c.id}')">🗑️</button>
    </div>
  `).join('') || `<div class="empty-state">Chưa có lịch học thêm nào.</div>`;
  const classCardCountEl = document.getElementById('classCardCount');
  if(classCardCountEl) classCardCountEl.textContent = classes.length;

  const rewardListEl = document.getElementById('settingsRewardList');
  rewardListEl.innerHTML = [...p.rewards].sort((a,b)=>a.threshold-b.threshold).map(r=>`
    <div class="list-item">
      <div class="emoji">${r.emoji}</div>
      <div class="info">
        <div class="t">${escapeHtml(r.title)}</div>
        <div class="s">Đạt ${r.threshold} ⭐</div>
      </div>
      <button class="icon-btn" onclick="openRewardModal('${r.id}')">✏️</button>
      <button class="icon-btn danger" onclick="deleteReward('${r.id}')">🗑️</button>
    </div>
  `).join('') || `<div class="empty-state">Chưa có mốc thưởng nào.</div>`;

  renderMilestoneSettings(p);
  renderPetSettings(p);

  // Số đếm hiện ngay trên tiêu đề card (kể cả khi đang gập lại) — để Bố/Mẹ biết
  // có bao nhiêu mục mà không cần mở card ra xem.
  const taskCardCountEl = document.getElementById('taskCardCount');
  if(taskCardCountEl) taskCardCountEl.textContent = activeTasks.length;
  const todoCardCountEl = document.getElementById('todoCardCount');
  if(todoCardCountEl) todoCardCountEl.textContent = activeTodos.length;
  const rewardCardCountEl = document.getElementById('rewardCardCount');
  if(rewardCardCountEl) rewardCardCountEl.textContent = p.rewards.length;

  const pinBtn = document.getElementById('managePinBtn');
  if(pinBtn){
    pinBtn.textContent = appData.parentPin ? '🔒' : '🔓';
    pinBtn.title = appData.parentPin
      ? 'Đã đặt mã PIN — bấm để đổi'
      : 'Chưa đặt mã PIN — bấm để đặt (nên đặt để chỉ Bố/Mẹ mới tặng/thu hồi/đổi sao được)';
  }
}

/* ---------- Quản lý Ngày nghỉ (Bố/Mẹ) — yêu cầu mã PIN cả khi thêm lẫn khi xoá ---------- */
// Đánh dấu 1 ngày là ngày nghỉ: checklist/to-do ngày đó không tick được, không tính
// sao, không tính streak. Nếu ngày đó lỡ đã được cộng sao từ trước (VD tick xong hết
// việc rồi mới đổi thành ngày nghỉ), thu hồi lại luôn — ngày nghỉ thì không giữ sao.
function addDayOffDate(dateKey){
  const p = activeProfile();
  p.dayOffDates = p.dayOffDates || {};
  if(p.dayOffDates[dateKey]) return; // đã đánh dấu rồi, không có gì để làm thêm
  p.dayOffDates[dateKey] = true;
  reconcileStarForDate(dateKey);
  // Ngày này đã lỡ dùng ❄️ mà nay thành ngày nghỉ thì không cần ❄️ nữa -> hoàn lại.
  if(p.frozenDays && p.frozenDays[dateKey]){
    delete p.frozenDays[dateKey];
    p.streakFreezes = (p.streakFreezes || 0) + 1;
  }
  saveAppData();
  renderAll();
}
function removeDayOffDate(dateKey){
  const p = activeProfile();
  if(p.dayOffDates) delete p.dayOffDates[dateKey];
  reconcileStarForDate(dateKey); // bỏ đánh dấu nhầm: đã làm xong hết việc thì trả lại sao
  saveAppData();
  renderAll();
}

// Mở lịch quản lý ngày nghỉ: xác nhận PIN 1 LẦN để mở, sau đó bấm trực tiếp
// từng ngày trên lịch để đánh dấu/bỏ đánh dấu (không cần nhập lại PIN mỗi ngày) —
// dùng cho việc đánh dấu nhiều ngày liền (VD cả tuần nghỉ Tết) đỡ mất công.
function requestManageDayOff(){
  const proceed = ()=> openDayOffCalModal();
  if(!appData.parentPin){ openPinSetupModal(proceed); } else { openPinVerifyModal(proceed); }
}

let dayOffCalViewYear, dayOffCalViewMonth;
function openDayOffCalModal(){
  const today = todayDate();
  dayOffCalViewYear = today.getFullYear();
  dayOffCalViewMonth = today.getMonth();
  renderDayOffCalGrid();
  document.getElementById('dayOffCalModal').classList.add('open');
}
function closeDayOffCalModal(){
  document.getElementById('dayOffCalModal').classList.remove('open');
  renderAll(); // phòng khi ngày vừa bấm là hôm nay/liên quan streak đang hiện (renderAll tự gọi lại renderSettings nếu đang ở trang Cài đặt)
}
function shiftDayOffCalMonth(delta){
  dayOffCalViewMonth += delta;
  if(dayOffCalViewMonth < 0){ dayOffCalViewMonth = 11; dayOffCalViewYear--; }
  else if(dayOffCalViewMonth > 11){ dayOffCalViewMonth = 0; dayOffCalViewYear++; }
  renderDayOffCalGrid();
}
function renderDayOffCalGrid(){
  document.getElementById('dayOffCalTitle').textContent = `Tháng ${dayOffCalViewMonth + 1}/${dayOffCalViewYear}`;
  document.getElementById('dayOffCalHead').innerHTML = ['T2','T3','T4','T5','T6','T7','CN'].map(l=>`<div>${l}</div>`).join('');

  const firstOfMonth = new Date(dayOffCalViewYear, dayOffCalViewMonth, 1);
  const daysInMonth = new Date(dayOffCalViewYear, dayOffCalViewMonth + 1, 0).getDate();
  const wdFirst = weekdayOf(firstOfMonth);
  const leadingBlanks = (wdFirst + 6) % 7;

  const cells = [];
  for(let i=0; i<leadingBlanks; i++) cells.push(null);
  for(let day=1; day<=daysInMonth; day++) cells.push(new Date(dayOffCalViewYear, dayOffCalViewMonth, day));

  const todayKey_ = todayKey();
  const gridEl = document.getElementById('dayOffCalGrid');
  gridEl.innerHTML = cells.map(d=>{
    if(!d) return `<div class="month-cal-cell empty"></div>`;
    const key = toKey(d);
    const off = isDayOff(key);
    const isToday = key === todayKey_;
    const cls = 'month-cal-cell' + (isToday ? ' today' : '') + (off ? ' dayoff' : '');
    return `<div class="${cls}" data-key="${key}" title="${off ? 'Bấm để bỏ đánh dấu' : 'Bấm để đánh dấu ngày nghỉ'}">${off ? '🌴' : d.getDate()}</div>`;
  }).join('');
  gridEl.querySelectorAll('[data-key]').forEach(cell=>{
    cell.addEventListener('click', ()=>{
      const key = cell.dataset.key;
      if(isDayOff(key)) removeDayOffDate(key); else addDayOffDate(key);
      renderDayOffCalGrid();
    });
  });
}

function deleteTask(id){
  if(!confirm('Xoá việc này?')) return;
  const p = activeProfile();
  p.tasks = p.tasks.filter(t=>t.id!==id);
  const result = reconcileTodayStar();
  saveAppData(); renderAll();
  if(result === 'awarded') celebrate();
  else if(result === 'revoked') notifyStarRevoked();
}
function deleteReward(id){
  if(!confirm('Xoá mốc thưởng này?')) return;
  const p = activeProfile();
  p.rewards = p.rewards.filter(r=>r.id!==id);
  saveAppData(); renderAll();
}

/* ---------- Backup: Export / Import ---------- */
function exportData(){
  const dataStr = JSON.stringify(appData, null, 2);
  const blob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `kid-checklist-backup-${todayKey()}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(()=>URL.revokeObjectURL(url), 2000);
}

function importDataFile(file){
  const reader = new FileReader();
  reader.onload = (e)=>{
    let parsed;
    try{
      parsed = JSON.parse(e.target.result);
    }catch(err){
      alert('Không đọc được file. Hãy chắc chắn đây là file sao lưu hợp lệ (.json).');
      return;
    }
    if(!parsed || !Array.isArray(parsed.profiles) || !parsed.profiles.length){
      alert('File không đúng định dạng sao lưu của app này.');
      return;
    }
    if(!confirm('Nhập dữ liệu sẽ THAY THẾ TOÀN BỘ dữ liệu hiện tại trên máy này (việc, sao, lịch sử...). Bạn có chắc chắn?')) return;

    appData = parsed;
    if(typeof appData.parentPin === 'undefined') appData.parentPin = null;
    appData.profiles.forEach(p=>{ if(!Array.isArray(p.starHistory)) p.starHistory = []; });
    if(!appData.activeProfileId || !getProfile(appData.activeProfileId)){
      appData.activeProfileId = appData.profiles[0].id;
    }
    normalizeAppData();
    saveAppData();
    renderAll();
    alert('Đã nhập dữ liệu thành công!');
  };
  reader.readAsText(file);
}

/* ---------- Parent PIN ---------- */
let pinSuccessCallback = null;
// Sau khi Bố/Mẹ nhập đúng PIN 1 lần, coi như đang trong "phiên làm việc của
// Bố/Mẹ" trong PARENT_SESSION_MS tiếp theo — các hành động cần PIN khác trong
// lúc này không hỏi lại nữa (VD sửa liên tiếp nhiều việc/nhiều ngày ở Bảng theo
// dõi tuần). Mỗi lần dùng lại phiên này sẽ tự gia hạn thêm (sliding), hết hạn
// nếu ngừng thao tác quá lâu — chỉ lưu trong bộ nhớ (biến JS), không lưu
// localStorage, nên tự hết khi tải lại trang/đóng app.
const PARENT_SESSION_MS = 180000; // 3 phút
let parentSessionUntil = 0;

function openPinSetupModal(onSuccess){
  pinSuccessCallback = onSuccess || null;
  document.getElementById('pinSetupNewInput').value = '';
  document.getElementById('pinSetupConfirmInput').value = '';
  document.getElementById('pinSetupError').textContent = '';
  document.getElementById('pinSetupModal').classList.add('open');
  setTimeout(()=>document.getElementById('pinSetupNewInput').focus(), 50);
}
function closePinSetupModal(){
  pinSuccessCallback = null;
  document.getElementById('pinSetupModal').classList.remove('open');
}
function savePinSetup(){
  const pin1 = document.getElementById('pinSetupNewInput').value.trim();
  const pin2 = document.getElementById('pinSetupConfirmInput').value.trim();
  const err = document.getElementById('pinSetupError');
  if(pin1.length < 4){ err.textContent = 'Mã PIN cần ít nhất 4 số.'; return; }
  if(pin1 !== pin2){ err.textContent = 'Hai mã PIN không khớp, nhập lại nhé.'; return; }
  appData.parentPin = pin1;
  saveAppData();
  parentSessionUntil = Date.now() + PARENT_SESSION_MS;
  document.getElementById('pinSetupModal').classList.remove('open');
  renderSettings();
  const cb = pinSuccessCallback; pinSuccessCallback = null;
  if(cb) cb();
}

function openPinVerifyModal(onSuccess){
  // Còn trong phiên làm việc của Bố/Mẹ (đã nhập đúng PIN gần đây) — khỏi hỏi lại,
  // đồng thời gia hạn thêm PARENT_SESSION_MS kể từ bây giờ.
  if(Date.now() < parentSessionUntil){
    parentSessionUntil = Date.now() + PARENT_SESSION_MS;
    if(onSuccess) onSuccess();
    return;
  }
  pinSuccessCallback = onSuccess || null;
  document.getElementById('pinVerifyInput').value = '';
  document.getElementById('pinVerifyError').textContent = '';
  document.getElementById('pinVerifyModal').classList.add('open');
  setTimeout(()=>document.getElementById('pinVerifyInput').focus(), 50);
}
function closePinVerifyModal(){
  pinSuccessCallback = null;
  document.getElementById('pinVerifyModal').classList.remove('open');
}
function submitPinVerify(){
  const val = document.getElementById('pinVerifyInput').value.trim();
  const err = document.getElementById('pinVerifyError');
  if(!appData.parentPin || val !== appData.parentPin){
    err.textContent = 'Mã PIN không đúng, thử lại nhé.';
    document.getElementById('pinVerifyInput').value = '';
    document.getElementById('pinVerifyInput').focus();
    return;
  }
  document.getElementById('pinVerifyModal').classList.remove('open');
  parentSessionUntil = Date.now() + PARENT_SESSION_MS;
  const cb = pinSuccessCallback; pinSuccessCallback = null;
  if(cb) cb();
}

/* ---------- Star Manage (Ba/Mẹ): Tặng sao / Thu hồi sao ---------- */
let starManageMode = 'gift'; // 'gift' | 'deduct'
let starReasonList = GIFT_REASONS;
let starReasonIdx = 0;

function renderStarReasonPicker(){
  const el = document.getElementById('starReasonRow');
  el.innerHTML = starReasonList.map((r,i)=>`<button type="button" class="day-chip ${i===starReasonIdx?'on':''}" data-idx="${i}">${r.emoji} ${r.text}</button>`).join('');
  el.querySelectorAll('.day-chip').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      el.querySelectorAll('.day-chip').forEach(b=>b.classList.remove('on'));
      btn.classList.add('on');
      starReasonIdx = parseInt(btn.dataset.idx, 10);
      const isCustom = starReasonList[starReasonIdx].text === 'Khác';
      document.getElementById('starCustomReasonWrap').style.display = isCustom ? 'block' : 'none';
    });
  });
}

function currentStarManageProfile(){
  return getProfile(document.getElementById('starManageProfileSelect').value) || activeProfile();
}

function setStarManageMode(mode){
  starManageMode = mode;
  document.querySelectorAll('#starManageTabs .seg-btn').forEach(b=>b.classList.toggle('on', b.dataset.mode===mode));

  const titleEl = document.getElementById('starManageTitle');
  const amtLabel = document.getElementById('starAmountLabel');
  const saveBtn = document.getElementById('starManageSaveBtn');

  if(mode === 'deduct'){
    titleEl.textContent = '⚠️ Thu hồi sao';
    amtLabel.textContent = 'Số sao thu hồi';
    saveBtn.textContent = '⚠️ Thu hồi';
    starReasonList = DEDUCT_REASONS;
  } else {
    titleEl.textContent = '🎁 Tặng sao cho con';
    amtLabel.textContent = 'Số sao tặng';
    saveBtn.textContent = '🎉 Tặng sao';
    starReasonList = GIFT_REASONS;
  }

  starReasonIdx = 0;
  renderStarReasonPicker();
  document.getElementById('starCustomReasonWrap').style.display = 'none';
  document.getElementById('starCustomReasonInput').value = '';
  document.getElementById('starAmountInput').value = 1;
  document.querySelectorAll('#starAmountQuick .day-chip').forEach(c=>c.classList.toggle('on', c.dataset.amt==='1'));
}

function openStarManageModal(mode){
  const sel = document.getElementById('starManageProfileSelect');
  sel.innerHTML = appData.profiles.map(p=>`<option value="${p.id}">${p.avatar} ${escapeHtml(p.name)}</option>`).join('');
  sel.value = appData.activeProfileId;
  setStarManageMode(mode || 'gift');
  document.getElementById('starManageModal').classList.add('open');
}
function closeStarManageModal(){
  document.getElementById('starManageModal').classList.remove('open');
}

function submitStarManage(){
  const p = currentStarManageProfile();
  if(!p){ return; }

  const chosen = starReasonList[starReasonIdx];
  let reasonEmoji = chosen ? chosen.emoji : (starManageMode==='deduct' ? '⚠️' : '🌟');
  let reasonText = chosen ? chosen.text : '';
  if(reasonText === 'Khác'){
    const custom = document.getElementById('starCustomReasonInput').value.trim();
    if(!custom){ alert('Nhập lý do nhé!'); return; }
    reasonText = custom;
    reasonEmoji = starManageMode === 'deduct' ? '⚠️' : '🌟';
  }

  let amount = parseInt(document.getElementById('starAmountInput').value, 10);
  if(!amount || amount < 1){ alert('Nhập số sao hợp lệ (từ 1 trở lên)!'); return; }

  if(starManageMode === 'gift'){
    p.stars += amount;
    addStarHistory(p, { type:'gift', dateKey: todayKey(), amount, reason: reasonText, emoji: reasonEmoji });
    saveAppData();
    closeStarManageModal();
    renderAll();
    celebrateGift(p, amount, reasonEmoji, reasonText);
  } else if(starManageMode === 'deduct'){
    // Chỉ thu hồi tối đa số sao đang có, để lịch sử (dùng tính lại sao khi gộp nhiều máy)
    // luôn khớp với số sao thật sự bị trừ.
    if(p.stars < 1){ alert(`${p.name} đang không có sao nào để thu hồi.`); return; }
    amount = Math.min(amount, p.stars);
    p.stars -= amount;
    addStarHistory(p, { type:'deduct', dateKey: todayKey(), amount: -amount, reason: reasonText, emoji: reasonEmoji });
    saveAppData();
    closeStarManageModal();
    renderAll();
    celebrateDeduct(p, amount, reasonEmoji, reasonText);
  }
}

function redeemReward(rewardId){
  const p = activeProfile();
  const r = p.rewards.find(x=>x.id===rewardId);
  if(!r) return;
  if(p.stars < r.threshold){ alert('Bé chưa đủ sao để đổi phần thưởng này!'); return; }
  if(!confirm(`Xác nhận đổi ${r.threshold} sao lấy phiếu "${r.title}"?`)) return;
  p.stars -= r.threshold;
  addStarHistory(p, { type:'redeem', dateKey: todayKey(), amount: -r.threshold, reason: r.title, emoji: r.emoji });
  p.vouchers = p.vouchers || [];
  p.vouchers.unshift({ id: uid('v'), title: r.title, emoji: r.emoji, cost: r.threshold, status: 'unused', redeemedAt: Date.now(), usedAt: null });
  saveAppData();
  renderChildRedeemList();
  renderAll();
  celebrateRedeem(p, r);
}

function buyStreakFreeze(){
  const p = activeProfile();
  if(p.stars < STREAK_FREEZE_COST){ alert('Bé chưa đủ sao để mua vật phẩm này!'); return; }
  if(!confirm(`Xác nhận đổi ${STREAK_FREEZE_COST} sao lấy 1 ${STREAK_FREEZE_EMOJI} Đóng băng streak?`)) return;
  p.stars -= STREAK_FREEZE_COST;
  p.streakFreezes = (p.streakFreezes || 0) + 1;
  addStarHistory(p, { type:'redeem', dateKey: todayKey(), amount: -STREAK_FREEZE_COST, reason: 'Đóng băng streak', emoji: STREAK_FREEZE_EMOJI });
  saveAppData();
  renderChildRedeemList();
  renderAll();
  showNotifyModal({
    icon: STREAK_FREEZE_EMOJI,
    title: 'Đã mua vật phẩm!',
    html: `${escapeHtml(p.name)} đang có <b>${p.streakFreezes} ${STREAK_FREEZE_EMOJI}</b>.<br><span style="font-size:13px;color:var(--muted)">Lỡ quên làm to-do 1 ngày, hệ thống sẽ tự dùng để giữ streak cho bé.</span>`,
  });
}

/* ---------- Đổi thưởng do BÉ tự bấm (không cần mã PIN) ---------- */
function renderChildRedeemList(){
  const p = activeProfile();
  const starsEl = document.getElementById('childRedeemStars');
  if(starsEl) starsEl.textContent = `${p.stars} ⭐`;
  const el = document.getElementById('childRedeemList');
  if(!el) return;
  const sorted = [...(p.rewards || [])].sort((a,b)=>a.threshold-b.threshold);

  // Vật phẩm ❄️ Đóng băng streak: giá + icon cố định, không nằm trong p.rewards
  // (không sửa/xoá được ở Cài đặt) — luôn ghim ở đầu danh sách đổi thưởng.
  const freezeEligible = p.stars >= STREAK_FREEZE_COST;
  const freezeHtml = `
    <div class="list-item">
      <div class="emoji">${STREAK_FREEZE_EMOJI}</div>
      <div class="info">
        <div class="t">Đóng băng streak</div>
        <div class="s">${STREAK_FREEZE_COST} ⭐ · đang có ${p.streakFreezes || 0} cái</div>
      </div>
      <button type="button" class="redeem-btn ${freezeEligible?'':'disabled'}" id="buyStreakFreezeBtn" ${freezeEligible?'':'disabled'}>Đổi</button>
    </div>
  `;

  const rewardsHtml = sorted.length === 0
    ? `<div class="empty-state">Chưa có mốc thưởng nào. Nhờ Ba Mẹ vào Cài đặt thêm nhé!</div>`
    : sorted.map(r=>{
      const eligible = p.stars >= r.threshold;
      const need = Math.max(0, r.threshold - p.stars);
      return `
        <div class="list-item">
          <div class="emoji">${r.emoji}</div>
          <div class="info">
            <div class="t">${escapeHtml(r.title)}</div>
            <div class="s">${r.threshold} ⭐${eligible ? '' : ` · cần thêm ${need} sao`}</div>
          </div>
          <button type="button" class="redeem-btn ${eligible?'':'disabled'}" data-reward-id="${r.id}" ${eligible?'':'disabled'}>Đổi</button>
        </div>
      `;
    }).join('');

  el.innerHTML = freezeHtml + rewardsHtml;
  const freezeBtn = document.getElementById('buyStreakFreezeBtn');
  if(freezeBtn && !freezeBtn.disabled) freezeBtn.addEventListener('click', buyStreakFreeze);
  el.querySelectorAll('.redeem-btn[data-reward-id]:not(.disabled)').forEach(btn=>{
    btn.addEventListener('click', ()=> redeemReward(btn.dataset.rewardId));
  });
}

function openChildRedeemModal(){
  renderChildRedeemList();
  document.getElementById('childRedeemModal').classList.add('open');
}
function closeChildRedeemModal(){
  document.getElementById('childRedeemModal').classList.remove('open');
}

/* ---------- Vouchers (Kho phiếu quà) ---------- */
function fmtVoucherDate(ts){
  if(!ts) return '';
  const d = new Date(ts);
  return `${pad(d.getDate())}/${pad(d.getMonth()+1)}`;
}

function markVoucherUsed(voucherId){
  const p = activeProfile();
  const v = (p.vouchers || []).find(x=>x.id===voucherId);
  if(!v || v.status === 'used') return;
  if(!confirm(`Xác nhận ${p.name} đã dùng phiếu "${v.title}"?`)) return;
  v.status = 'used';
  v.usedAt = Date.now();
  saveAppData();
  renderAll();
}

function deleteVoucher(voucherId){
  const p = activeProfile();
  const v = (p.vouchers || []).find(x=>x.id===voucherId);
  if(!v) return;
  if(!confirm(`Xoá phiếu "${v.title}" đã dùng khỏi danh sách?`)) return;
  p.vouchers = p.vouchers.filter(x=>x.id!==voucherId);
  saveAppData();
  renderAll();
}

function refundVoucher(voucherId){
  const p = activeProfile();
  const v = (p.vouchers || []).find(x=>x.id===voucherId);
  if(!v || v.status === 'used') return;
  if(v.cost > 0){
    if(!confirm(`Xoá phiếu "${v.title}" và hoàn lại ${v.cost} sao?`)) return;
    p.stars += v.cost;
    addStarHistory(p, { type:'redeem', dateKey: todayKey(), amount: v.cost, reason: `Hoàn sao (huỷ phiếu ${v.title})`, emoji: '↩️' });
  } else {
    if(!confirm(`Xoá phiếu "${v.title}" khỏi danh sách?`)) return;
  }
  p.vouchers = p.vouchers.filter(x=>x.id!==voucherId);
  saveAppData();
  renderAll();
}
function requestRefundVoucher(voucherId){
  const proceed = () => refundVoucher(voucherId);
  if(!appData.parentPin){ openPinSetupModal(proceed); } else { openPinVerifyModal(proceed); }
}

/* ---------- Tặng phiếu quà trực tiếp (không tốn sao) ---------- */
const EMOJI_CHOICES_VOUCHER = EMOJI_CHOICES_REWARD;
function openGiftVoucherModal(){
  document.getElementById('giftVoucherTitleInput').value = '';
  renderEmojiPicker('giftVoucherEmojiPicker', 'reward', EMOJI_CHOICES_VOUCHER[0], 'giftVoucherEmojiInput');
  document.getElementById('giftVoucherEmojiInput').value = EMOJI_CHOICES_VOUCHER[0];
  document.getElementById('giftVoucherModal').classList.add('open');
}
function closeGiftVoucherModal(){
  document.getElementById('giftVoucherModal').classList.remove('open');
}
function saveGiftVoucherModal(){
  const p = activeProfile();
  const title = document.getElementById('giftVoucherTitleInput').value.trim();
  if(!title){ alert('Nhập nội dung phiếu quà nhé!'); return; }
  const emoji = document.getElementById('giftVoucherEmojiInput').value || EMOJI_CHOICES_VOUCHER[0];
  p.vouchers = p.vouchers || [];
  p.vouchers.unshift({ id: uid('v'), title, emoji, cost: 0, status: 'unused', redeemedAt: Date.now(), usedAt: null });
  saveAppData();
  closeGiftVoucherModal();
  renderAll();
  showNotifyModal({ icon: emoji, title: 'Đã tặng phiếu quà!', html: `Phiếu "<b>${escapeHtml(title)}</b>" đã được lưu vào tab 🎫 Phiếu quà của ${escapeHtml(p.name)}.`, confetti: true });
}

// true = đang hiện TẤT CẢ phiếu đã dùng (kể cả >30 ngày), sau khi bấm "Xem thêm".
// Reset về false mỗi lần chuyển VÀO tab Phiếu quà (switchTab()).
let voucherShowAllUsed = false;
function renderVouchersPage(){
  const p = activeProfile();
  document.getElementById('voucherProfileName').textContent = `Kho phiếu quà tặng của ${p.name} ${p.avatar}`;

  const vouchers = (p.vouchers || []).slice().sort((a,b)=>(b.redeemedAt||0)-(a.redeemedAt||0));
  const unused = vouchers.filter(v=>v.status!=='used');
  const used = vouchers.filter(v=>v.status==='used');

  const unusedEl = document.getElementById('voucherUnusedList');
  if(unused.length === 0){
    unusedEl.innerHTML = `<div class="empty-state"><span class="big">🎫</span>Chưa có phiếu nào đang chờ dùng.<br>Vào nút ⭐ → Đổi thưởng để tạo phiếu nhé!</div>`;
  } else {
    unusedEl.innerHTML = unused.map(v=>`
      <div class="voucher-card unused">
        <div class="voucher-emoji">${v.emoji}</div>
        <div class="voucher-info">
          <div class="voucher-title">${escapeHtml(v.title)}</div>
          <div class="voucher-meta">${v.cost > 0 ? `Đổi ${v.cost} ⭐` : '🎁 Quà tặng từ bố mẹ'} · ${fmtVoucherDate(v.redeemedAt)}</div>
        </div>
        <div class="voucher-actions">
          <button type="button" class="voucher-use-btn" data-use-id="${v.id}">🎉 Dùng</button>
          <button type="button" class="voucher-refund-btn" data-refund-id="${v.id}" title="${v.cost>0 ? 'Hoàn sao, hủy phiếu' : 'Xoá phiếu này'}">${v.cost>0 ? '↩️ Hoàn sao' : '🗑️ Xoá phiếu'}</button>
        </div>
      </div>
    `).join('');
    unusedEl.querySelectorAll('[data-use-id]').forEach(btn=>{
      btn.addEventListener('click', ()=> markVoucherUsed(btn.dataset.useId));
    });
    unusedEl.querySelectorAll('[data-refund-id]').forEach(btn=>{
      btn.addEventListener('click', ()=> requestRefundVoucher(btn.dataset.refundId));
    });
  }

  // Phiếu đã dùng càng dùng lâu càng dài ra, mà thực tế không cần xem lại phiếu
  // cũ hơn 1 tháng — mặc định chỉ hiện phiếu dùng trong 30 ngày gần nhất, phiếu
  // cũ hơn ẩn bớt (không xoá dữ liệu) sau nút "Xem thêm" để vẫn tra lại được khi
  // cần. voucherShowAllUsed reset về false mỗi lần vào lại tab Phiếu quà.
  const usedCutoff = Date.now() - 30*24*60*60*1000;
  const usedRecent = used.filter(v => (v.usedAt||0) >= usedCutoff);
  const usedOlder = used.filter(v => (v.usedAt||0) < usedCutoff);
  const usedToShow = voucherShowAllUsed ? used : usedRecent;

  const usedEl = document.getElementById('voucherUsedList');
  if(used.length === 0){
    usedEl.innerHTML = `<div class="empty-state" style="padding:12px 0">Chưa có phiếu nào đã dùng.</div>`;
  } else if(usedToShow.length === 0){
    // Có phiếu cũ nhưng không có phiếu nào trong 30 ngày qua.
    usedEl.innerHTML = `<div class="empty-state" style="padding:12px 0">Không có phiếu nào dùng trong 30 ngày qua.</div>
      <button type="button" class="add-btn neutral" id="voucherShowMoreBtn">Xem ${usedOlder.length} phiếu cũ hơn</button>`;
    document.getElementById('voucherShowMoreBtn').addEventListener('click', ()=>{ voucherShowAllUsed = true; renderVouchersPage(); });
  } else {
    usedEl.innerHTML = usedToShow.map(v=>`
      <div class="voucher-card used">
        <div class="voucher-emoji">${v.emoji}</div>
        <div class="voucher-info">
          <div class="voucher-title strike">${escapeHtml(v.title)}</div>
          <div class="voucher-meta">Đã dùng ${fmtVoucherDate(v.usedAt)}</div>
        </div>
        <button type="button" class="icon-btn danger" data-delete-id="${v.id}">🗑️</button>
      </div>
    `).join('')
    + (!voucherShowAllUsed && usedOlder.length > 0
        ? `<button type="button" class="add-btn neutral" id="voucherShowMoreBtn">Xem thêm ${usedOlder.length} phiếu cũ hơn (&gt;30 ngày)</button>`
        : '');
    usedEl.querySelectorAll('[data-delete-id]').forEach(btn=>{
      btn.addEventListener('click', ()=> deleteVoucher(btn.dataset.deleteId));
    });
    const showMoreBtn = document.getElementById('voucherShowMoreBtn');
    if(showMoreBtn) showMoreBtn.addEventListener('click', ()=>{ voucherShowAllUsed = true; renderVouchersPage(); });
  }

  updateTabBadges();
}

/* ---------- Date picker (lịch dạng lưới thay cho input ngày native) ----------
   iOS Safari không tự khoá/làm mờ ngày quá khứ trên wheel picker của input
   type=date (chỉ báo lỗi lúc submit) nên bé vẫn kéo chọn được ngày quá khứ.
   Tự vẽ lịch dạng lưới (giống lịch theo dõi ở tab To-do) để disable hẳn được
   từng ô ngày quá khứ, không bấm được luôn — đồng nhất trên mọi thiết bị. */
let datePickerViewYear, datePickerViewMonth;
let datePickerMinKey = null;
let datePickerSelectedKey = null;
let datePickerOnSelect = null;

function openDatePicker(currentKey, minKey, onSelect){
  const base = dateFromKey(currentKey || minKey || todayKey());
  datePickerViewYear = base.getFullYear();
  datePickerViewMonth = base.getMonth();
  datePickerMinKey = minKey || null;
  datePickerSelectedKey = currentKey || null;
  datePickerOnSelect = onSelect;
  renderDatePickerGrid();
  document.getElementById('datePickerModal').classList.add('open');
}
function closeDatePicker(){
  document.getElementById('datePickerModal').classList.remove('open');
  datePickerOnSelect = null;
}
function shiftDatePickerMonth(delta){
  datePickerViewMonth += delta;
  if(datePickerViewMonth < 0){ datePickerViewMonth = 11; datePickerViewYear--; }
  else if(datePickerViewMonth > 11){ datePickerViewMonth = 0; datePickerViewYear++; }
  renderDatePickerGrid();
}
function renderDatePickerGrid(){
  document.getElementById('datePickerTitle').textContent = `Tháng ${datePickerViewMonth + 1}/${datePickerViewYear}`;
  document.getElementById('datePickerHead').innerHTML = ['T2','T3','T4','T5','T6','T7','CN'].map(l=>`<div>${l}</div>`).join('');

  const firstOfMonth = new Date(datePickerViewYear, datePickerViewMonth, 1);
  const daysInMonth = new Date(datePickerViewYear, datePickerViewMonth + 1, 0).getDate();
  const wdFirst = weekdayOf(firstOfMonth);
  const leadingBlanks = (wdFirst + 6) % 7; // convert to Monday-start offset

  const cells = [];
  for(let i=0; i<leadingBlanks; i++) cells.push(null);
  for(let day=1; day<=daysInMonth; day++) cells.push(new Date(datePickerViewYear, datePickerViewMonth, day));

  const gridEl = document.getElementById('datePickerGrid');
  gridEl.innerHTML = cells.map(d=>{
    if(!d) return `<div class="month-cal-cell empty"></div>`;
    const key = toKey(d);
    const disabled = !!(datePickerMinKey && key < datePickerMinKey);
    const isSelected = key === datePickerSelectedKey;
    const cls = 'month-cal-cell' + (disabled ? ' disabled' : '') + (isSelected ? ' selected' : '');
    return `<div class="${cls}" data-key="${key}">${d.getDate()}</div>`;
  }).join('');
  gridEl.querySelectorAll('.month-cal-cell:not(.empty):not(.disabled)').forEach(cell=>{
    cell.addEventListener('click', ()=>{
      const key = cell.dataset.key;
      const cb = datePickerOnSelect;
      closeDatePicker();
      if(cb) cb(key);
    });
  });
}

/* ---------- Task modal ---------- */
let editingTaskId = null;
let taskScheduleType = 'repeat'; // 'repeat' | 'once'

function setTaskScheduleType(type){
  taskScheduleType = type;
  document.querySelectorAll('#taskScheduleTypeTabs .seg-btn').forEach(b=>b.classList.toggle('on', b.dataset.type===type));
  document.getElementById('taskDaysField').style.display = type === 'repeat' ? 'block' : 'none';
  document.getElementById('taskOnceDateField').style.display = type === 'once' ? 'block' : 'none';
}

// Gán giá trị cho cặp (input ẩn giữ dateKey, nút hiển thị ngày đã format) dùng
// chung cho cả modal Việc và To-do "1 lần".
function setOnceDateValue(inputId, btnId, key){
  document.getElementById(inputId).value = key;
  document.getElementById(btnId).textContent = '📅 ' + fmtDateShort(key);
}

function openTaskModal(id){
  editingTaskId = id || null;
  const p = activeProfile();
  const t = id ? p.tasks.find(x=>x.id===id) : { title:'', emoji:EMOJI_CHOICES_TASK[0], days:[0,1,2,3,4,5,6] };
  document.getElementById('taskModalTitle').textContent = id ? 'Sửa việc' : 'Thêm việc mới';
  document.getElementById('taskTitleInput').value = t.title;
  // Emoji picker của Việc có thêm xử lý riêng cho icon "đặc biệt" 🎒 (xem
  // HOMEWORK_LINK_EMOJI): cập nhật hint + điền sẵn tên việc chuẩn — nhưng CHỈ khi
  // bé/phụ huynh chủ động BẤM CHỌN icon này (không đụng vào tên việc khi chỉ mở
  // modal sửa 1 việc đã có sẵn icon 🎒 từ trước, tránh ghi đè tên đã đặt).
  renderEmojiPicker('taskEmojiPicker', 'task', t.emoji, 'taskEmojiInput', (emoji)=>{
    updateTaskHomeworkLinkHint();
    if(emoji === HOMEWORK_LINK_EMOJI){
      document.getElementById('taskTitleInput').value = HOMEWORK_LINK_TASK_TITLE;
    }
  });
  document.getElementById('taskEmojiInput').value = t.emoji;
  updateTaskHomeworkLinkHint();
  renderDaysPicker(t.days && t.days.length ? t.days : [0,1,2,3,4,5,6]);
  setOnceDateValue('taskOnceDateInput', 'taskOnceDateBtn', t.onceDate || todayKey());
  setTaskScheduleType(t.onceDate ? 'once' : 'repeat');
  document.getElementById('taskModal').classList.add('open');
}
function closeTaskModal(){ document.getElementById('taskModal').classList.remove('open'); }
function updateTaskHomeworkLinkHint(){
  const emoji = document.getElementById('taskEmojiInput').value;
  document.getElementById('taskHomeworkLinkHint').style.display = (emoji === HOMEWORK_LINK_EMOJI) ? 'block' : 'none';
}

function renderDaysPicker(selectedDays, containerId){
  const el = document.getElementById(containerId || 'daysRow');
  el.innerHTML = DAY_NAMES.map((name,i)=>`<button type="button" class="day-chip ${selectedDays.includes(i)?'on':''}" data-day="${i}">${name}</button>`).join('');
  el.querySelectorAll('.day-chip').forEach(chip=>{
    chip.addEventListener('click', ()=> chip.classList.toggle('on'));
  });
}
// Bộ chọn biểu tượng: trong form chỉ hiện 1 nút (icon đang chọn + "Đổi biểu
// tượng"), bấm vào mở bảng chọn #emojiPickerModal chia tab theo chủ đề của
// EMOJI_SETS[setKey]. Chọn xong ghi vào hidden input + gọi onPick(emoji) nếu có.
function renderEmojiPicker(containerId, setKey, selected, hiddenInputId, onPick){
  const el = document.getElementById(containerId);
  el.innerHTML = `<button type="button" class="emoji-select-btn">
    <span class="emoji-select-current">${selected || ''}</span>
    <span class="emoji-select-label">Đổi biểu tượng</span>
    <span class="emoji-select-arrow">›</span>
  </button>`;
  el.querySelector('button').addEventListener('click', ()=>{
    openEmojiPickerModal(setKey, document.getElementById(hiddenInputId).value || selected, (emoji)=>{
      document.getElementById(hiddenInputId).value = emoji;
      el.querySelector('.emoji-select-current').textContent = emoji;
      if(onPick) onPick(emoji);
    });
  });
}

let emojiPickerState = null; // { setKey, selected, tab, onChoose }
function openEmojiPickerModal(setKey, selected, onChoose){
  const cats = EMOJI_SETS[setKey];
  // Mở sẵn tab chứa icon đang chọn (nếu có), không thì tab đầu tiên.
  const tab = cats.find(k => EMOJI_CATALOG[k].emojis.includes(selected)) || cats[0];
  emojiPickerState = { setKey, selected, tab, onChoose };
  renderEmojiPickerModal();
  document.getElementById('emojiPickerModal').classList.add('open');
}
function renderEmojiPickerModal(){
  const st = emojiPickerState;
  const tabsEl = document.getElementById('emojiPickerTabs');
  tabsEl.innerHTML = EMOJI_SETS[st.setKey].map(k=>{
    const c = EMOJI_CATALOG[k];
    return `<button type="button" class="emoji-tab ${k===st.tab?'on':''}" data-cat="${k}">${c.icon} ${c.name}</button>`;
  }).join('');
  tabsEl.querySelectorAll('.emoji-tab').forEach(b=>{
    b.addEventListener('click', ()=>{ st.tab = b.dataset.cat; renderEmojiPickerModal(); });
  });
  const gridEl = document.getElementById('emojiPickerGrid');
  gridEl.innerHTML = EMOJI_CATALOG[st.tab].emojis.map(e=>
    `<button type="button" class="emoji-choice ${e===st.selected?'sel':''}" data-emoji="${e}">${e}</button>`
  ).join('');
  gridEl.querySelectorAll('.emoji-choice').forEach(b=>{
    b.addEventListener('click', ()=>{
      st.onChoose(b.dataset.emoji);
      closeEmojiPickerModal();
    });
  });
  const activeTab = tabsEl.querySelector('.emoji-tab.on');
  if(activeTab) activeTab.scrollIntoView({ block:'nearest', inline:'nearest' });
}
function closeEmojiPickerModal(){
  document.getElementById('emojiPickerModal').classList.remove('open');
  emojiPickerState = null;
}

function saveTaskModal(){
  const title = document.getElementById('taskTitleInput').value.trim();
  if(!title){ alert('Nhập tên việc cần làm nhé!'); return; }
  const emoji = document.getElementById('taskEmojiInput').value || EMOJI_CHOICES_TASK[0];

  let days = [];
  let onceDate = null;
  if(taskScheduleType === 'once'){
    onceDate = document.getElementById('taskOnceDateInput').value;
    if(!onceDate){ alert('Chọn ngày cho việc này nhé!'); return; }
    if(onceDate < todayKey()){ alert('Chỉ chọn được ngày hôm nay hoặc sau này thôi nhé!'); return; }
  } else {
    days = [...document.querySelectorAll('#daysRow .day-chip.on')].map(c=>parseInt(c.dataset.day,10));
    if(days.length===0){ alert('Chọn ít nhất 1 ngày trong tuần!'); return; }
  }

  const p = activeProfile();
  if(editingTaskId){
    const t = p.tasks.find(x=>x.id===editingTaskId);
    if(!t){ closeTaskModal(); alertItemGone(); return; }
    t.title = title; t.emoji = emoji; t.days = days;
    if(onceDate) t.onceDate = onceDate; else delete t.onceDate;
  } else {
    const newTask = { id: uid(), title, emoji, days, createdAt: Date.now() };
    if(onceDate) newTask.onceDate = onceDate;
    p.tasks.push(newTask);
  }
  // Sửa/thêm việc có thể làm thay đổi tổng số việc hôm nay -> đối chiếu lại xem
  // sao đã cộng có còn hợp lệ không (xem giải thích ở reconcileTodayStar()).
  const result = reconcileTodayStar();
  saveAppData();
  closeTaskModal();
  renderAll();
  if(result === 'awarded') celebrate();
  else if(result === 'revoked') notifyStarRevoked();
}

/* ---------- Todo modal (không bắt buộc) ---------- */
let editingTodoId = null;
let todoScheduleType = 'repeat'; // 'repeat' | 'once'

function setTodoScheduleType(type){
  todoScheduleType = type;
  document.querySelectorAll('#todoScheduleTypeTabs .seg-btn').forEach(b=>b.classList.toggle('on', b.dataset.type===type));
  document.getElementById('todoDaysField').style.display = type === 'repeat' ? 'block' : 'none';
  document.getElementById('todoOnceDateField').style.display = type === 'once' ? 'block' : 'none';
}

function openTodoModal(id){
  editingTodoId = id || null;
  const p = activeProfile();
  const t = id ? p.todos.find(x=>x.id===id) : { title:'', emoji:EMOJI_CHOICES_TASK[0], days:[0,1,2,3,4,5,6] };
  document.getElementById('todoModalTitle').textContent = id ? 'Sửa việc to-do' : 'Thêm việc to-do mới';
  document.getElementById('todoTitleInput').value = t.title;
  renderEmojiPicker('todoEmojiPicker', 'task', t.emoji, 'todoEmojiInput');
  document.getElementById('todoEmojiInput').value = t.emoji;
  renderDaysPicker(t.days && t.days.length ? t.days : [0,1,2,3,4,5,6], 'todoDaysRow');
  setOnceDateValue('todoOnceDateInput', 'todoOnceDateBtn', t.onceDate || todayKey());
  setTodoScheduleType(t.onceDate ? 'once' : 'repeat');
  document.getElementById('todoModal').classList.add('open');
}
function closeTodoModal(){ document.getElementById('todoModal').classList.remove('open'); }
function saveTodoModal(){
  const title = document.getElementById('todoTitleInput').value.trim();
  if(!title){ alert('Nhập tên việc to-do nhé!'); return; }
  const emoji = document.getElementById('todoEmojiInput').value || EMOJI_CHOICES_TASK[0];

  let days = [];
  let onceDate = null;
  if(todoScheduleType === 'once'){
    onceDate = document.getElementById('todoOnceDateInput').value;
    if(!onceDate){ alert('Chọn ngày cho việc này nhé!'); return; }
    if(onceDate < todayKey()){ alert('Chỉ chọn được ngày hôm nay hoặc sau này thôi nhé!'); return; }
  } else {
    days = [...document.querySelectorAll('#todoDaysRow .day-chip.on')].map(c=>parseInt(c.dataset.day,10));
    if(days.length===0){ alert('Chọn ít nhất 1 ngày trong tuần!'); return; }
  }

  const p = activeProfile();
  if(editingTodoId){
    const t = p.todos.find(x=>x.id===editingTodoId);
    if(!t){ closeTodoModal(); alertItemGone(); return; }
    t.title = title; t.emoji = emoji; t.days = days;
    if(onceDate) t.onceDate = onceDate; else delete t.onceDate;
  } else {
    // createdAt: mốc để todosForDate() không áp dụng việc này ngược về quá khứ
    // (trước ngày tạo) — xem giải thích ở todosForDate().
    const newTodo = { id: uid(), title, emoji, days, createdAt: Date.now() };
    if(onceDate) newTodo.onceDate = onceDate;
    p.todos.push(newTodo);
  }
  saveAppData();
  closeTodoModal();
  renderAll();
}
function deleteTodoItem(id){
  if(!confirm('Xoá việc to-do này?')) return;
  const p = activeProfile();
  p.todos = p.todos.filter(t=>t.id!==id);
  relockRecentTodoDays();
  saveAppData(); renderAll();
}

/* ---------- Class modal (Lịch học thêm) ---------- */
let editingClassId = null;
function openClassModal(id){
  editingClassId = id || null;
  const p = activeProfile();
  const c = id ? p.extraClasses.find(x=>x.id===id) : { title:'', emoji:EMOJI_CHOICES_CLASS[0], days:[], startTime:'', endTime:'' };
  document.getElementById('classModalTitle').textContent = id ? 'Sửa lịch học' : 'Thêm lịch học mới';
  document.getElementById('classTitleInput').value = c.title;
  renderEmojiPicker('classEmojiPicker', 'cls', c.emoji, 'classEmojiInput');
  document.getElementById('classEmojiInput').value = c.emoji;
  renderDaysPicker(c.days || [], 'classDaysRow');
  document.getElementById('classStartTimeInput').value = c.startTime || '';
  document.getElementById('classEndTimeInput').value = c.endTime || '';
  document.getElementById('classModal').classList.add('open');
}
function closeClassModal(){ document.getElementById('classModal').classList.remove('open'); }
function saveClassModal(){
  const title = document.getElementById('classTitleInput').value.trim();
  if(!title){ alert('Nhập tên lớp học nhé!'); return; }
  const emoji = document.getElementById('classEmojiInput').value || EMOJI_CHOICES_CLASS[0];
  const days = [...document.querySelectorAll('#classDaysRow .day-chip.on')].map(c=>parseInt(c.dataset.day,10));
  if(days.length===0){ alert('Chọn ít nhất 1 ngày trong tuần!'); return; }
  const startTime = document.getElementById('classStartTimeInput').value;
  if(!startTime){ alert('Chọn giờ bắt đầu nhé!'); return; }
  const endTime = document.getElementById('classEndTimeInput').value || null;

  const p = activeProfile();
  p.extraClasses = p.extraClasses || [];
  if(editingClassId){
    const c = p.extraClasses.find(x=>x.id===editingClassId);
    if(!c){ closeClassModal(); alertItemGone(); return; }
    c.title = title; c.emoji = emoji; c.days = days; c.startTime = startTime; c.endTime = endTime;
  } else {
    p.extraClasses.push({ id: uid(), title, emoji, days, startTime, endTime });
  }
  saveAppData();
  closeClassModal();
  renderAll();
}
function deleteClass(id){
  if(!confirm('Xoá lịch học này?')) return;
  const p = activeProfile();
  p.extraClasses = p.extraClasses.filter(x=>x.id!==id);
  saveAppData();
  renderAll();
}

/* ---------- Reward modal ---------- */
let editingRewardId = null;
function openRewardModal(id){
  editingRewardId = id || null;
  const p = activeProfile();
  const r = id ? p.rewards.find(x=>x.id===id) : { title:'', emoji:EMOJI_CHOICES_REWARD[0], threshold:5 };
  document.getElementById('rewardModalTitle').textContent = id ? 'Sửa phần thưởng' : 'Thêm phần thưởng';
  document.getElementById('rewardTitleInput').value = r.title;
  document.getElementById('rewardThresholdInput').value = r.threshold;
  renderEmojiPicker('rewardEmojiPicker', 'reward', r.emoji, 'rewardEmojiInput');
  document.getElementById('rewardEmojiInput').value = r.emoji;
  document.getElementById('rewardModal').classList.add('open');
}
function closeRewardModal(){ document.getElementById('rewardModal').classList.remove('open'); }
function saveRewardModal(){
  const title = document.getElementById('rewardTitleInput').value.trim();
  const threshold = parseInt(document.getElementById('rewardThresholdInput').value, 10);
  if(!title){ alert('Nhập tên phần thưởng nhé!'); return; }
  if(!threshold || threshold<1){ alert('Nhập số sao hợp lệ!'); return; }
  const emoji = document.getElementById('rewardEmojiInput').value || EMOJI_CHOICES_REWARD[0];

  const p = activeProfile();
  if(editingRewardId){
    const r = p.rewards.find(x=>x.id===editingRewardId);
    if(!r){ closeRewardModal(); alertItemGone(); return; }
    r.title = title; r.threshold = threshold; r.emoji = emoji;
  } else {
    p.rewards.push({ id: uid(), title, threshold, emoji });
  }
  saveAppData();
  closeRewardModal();
  renderAll();
}

/* ---------- Profile picker ---------- */
function renderPicker(){
  const grid = document.getElementById('profileGrid');
  grid.innerHTML = appData.profiles.map(p=>`
    <div class="profile-tile" data-id="${p.id}">
      <button type="button" class="profile-tile-main" data-id="${p.id}">
        <div class="profile-avatar">${p.avatar}</div>
        <div class="profile-name">${escapeHtml(p.name)}</div>
        <div class="profile-stars">⭐ ${p.stars}</div>
      </button>
      <button type="button" class="profile-edit-btn" data-id="${p.id}">✏️</button>
      ${appData.profiles.length>1 ? `<button type="button" class="profile-del-btn" data-id="${p.id}">🗑️</button>` : ''}
    </div>
  `).join('') + `
    <button type="button" class="profile-tile add-tile" id="addProfileTile">
      <div class="profile-avatar">➕</div>
      <div class="profile-name">Thêm bé</div>
    </button>
  `;

  grid.querySelectorAll('.profile-tile-main').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      appData.activeProfileId = btn.dataset.id;
      // Đối chiếu lại sao hôm nay của bé này ngay khi chuyển qua — bắt các trường
      // hợp dữ liệu bị sai từ trước (xem reconcileTodayStar()) mà chưa có dịp
      // tick/sửa gì để tự đối chiếu lại.
      const result = reconcileTodayStar();
      saveAppData();
      switchTab('today');
      if(result === 'awarded') celebrate();
      else if(result === 'revoked') notifyStarRevoked();
    });
  });
  grid.querySelectorAll('.profile-edit-btn').forEach(btn=>{
    btn.addEventListener('click', (e)=>{ e.stopPropagation(); openProfileModal(btn.dataset.id); });
  });
  grid.querySelectorAll('.profile-del-btn').forEach(btn=>{
    btn.addEventListener('click', (e)=>{
      e.stopPropagation();
      const p = getProfile(btn.dataset.id);
      if(!confirm(`Xoá hồ sơ của "${p.name}"? Toàn bộ dữ liệu (việc, sao, thống kê) sẽ mất.`)) return;
      appData.profiles = appData.profiles.filter(x=>x.id!==btn.dataset.id);
      if(appData.activeProfileId === btn.dataset.id){
        appData.activeProfileId = appData.profiles[0].id;
      }
      saveAppData();
      renderPicker();
    });
  });
  document.getElementById('addProfileTile').addEventListener('click', ()=> openProfileModal(null));
}

let editingProfileId = null;
function openProfileModal(id){
  editingProfileId = id || null;
  const p = id ? getProfile(id) : { name:'', avatar: AVATAR_CHOICES[appData.profiles.length % AVATAR_CHOICES.length] };
  document.getElementById('profileModalTitle').textContent = id ? 'Sửa hồ sơ' : 'Thêm bé mới';
  document.getElementById('profileNameInput').value = p.name;
  renderEmojiPicker('profileAvatarPicker', 'avatar', p.avatar, 'profileAvatarInput');
  document.getElementById('profileAvatarInput').value = p.avatar;
  document.getElementById('profileModal').classList.add('open');
}
function closeProfileModal(){ document.getElementById('profileModal').classList.remove('open'); }
function saveProfileModal(){
  const name = document.getElementById('profileNameInput').value.trim();
  if(!name){ alert('Nhập tên bé nhé!'); return; }
  const avatar = document.getElementById('profileAvatarInput').value || AVATAR_CHOICES[0];

  if(editingProfileId){
    const p = getProfile(editingProfileId);
    if(!p){ closeProfileModal(); alertItemGone(); return; }
    p.name = name; p.avatar = avatar;
  } else {
    const p = newProfile(name, avatar);
    appData.profiles.push(p);
    appData.activeProfileId = p.id;
  }
  saveAppData();
  closeProfileModal();
  renderPicker();
  if(document.getElementById('page-picker').classList.contains('active')) renderPicker();
}

/* ---------- Tabs ---------- */
function switchTab(name){
  // Đổi trang/đổi bé (chọn bé xong cũng gọi switchTab('today')) -> dùng ❄️ cho ngày
  // lỡ quên nếu cần, TRƯỚC khi vẽ streak. Hàm idempotent nên gọi nhiều lần không sao.
  applyStreakFreezes();
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  document.getElementById('page-'+name).classList.add('active');
  document.querySelectorAll('.tabbar button').forEach(b=>b.classList.toggle('active', b.dataset.tab===name));
  document.getElementById('tabbar').style.display = (name==='picker' || name==='datamanage' || name==='history' || name==='stats') ? 'none' : 'flex';
  if(name==='today') renderToday();
  if(name==='homework') renderHomeworkPage();
  if(name==='todo'){ resetTodoCalToCurrentMonth(); renderTodoPage(); }
  if(name==='stats'){ resetStatsWeekToCurrent(); renderStats(); }
  if(name==='history') renderHistory();
  if(name==='voucher'){ voucherShowAllUsed = false; renderVouchersPage(); }
  if(name==='settings') renderSettings();
  if(name==='picker') renderPicker();
  if(name==='datamanage'){ renderSyncSettings(); renderNotifyCard(); }
}

/* ---------- Init ---------- */
function renderAll(){
  applyStreakFreezes();
  renderToday();
  const activePage = document.querySelector('.page.active');
  if(activePage && activePage.id === 'page-homework') renderHomeworkPage();
  if(activePage && activePage.id === 'page-todo') renderTodoPage();
  if(activePage && activePage.id === 'page-stats') renderStats();
  if(activePage && activePage.id === 'page-history') renderHistory();
  if(activePage && activePage.id === 'page-voucher') renderVouchersPage();
  if(activePage && activePage.id === 'page-settings') renderSettings();
  if(activePage && activePage.id === 'page-picker') renderPicker();
  if(activePage && activePage.id === 'page-datamanage'){ renderSyncSettings(); renderNotifyCard(); }
}

/* ---------- Đồng bộ nhiều thiết bị qua Firebase (tuỳ chọn) ---------- */
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyADHMVXLZiiNt23HKygAZHfbVPE9BmdKHE",
  authDomain: "kid-checklist-14544.firebaseapp.com",
  projectId: "kid-checklist-14544",
  storageBucket: "kid-checklist-14544.firebasestorage.app",
  messagingSenderId: "638904549868",
  appId: "1:638904549868:web:700bb8b98ec82550c7c0c9"
};
const SYNC_CODE_KEY = 'kidChecklistSyncCode_v1';
// "Bản gốc" của máy này: bản dữ liệu gần nhất mà máy BIẾT CHẮC đang khớp với mây
// (lưu riêng từng máy ở localStorage, không đồng bộ). Dùng để biết máy này đã sửa
// gì so với mây (local vs base) và mây đã đổi gì từ máy khác (remote vs base) —
// từ đó GỘP 2 bên (xem mergeAppData) thay vì bản sau ghi đè nguyên khối bản trước.
// Fix bug thật (03/10/2026): iPad và điện thoại cùng mở 1 bé, mỗi máy tick 1 việc
// khác nhau -> trước đây máy nào đẩy sau thì xoá mất việc máy kia vừa tick, có lúc
// 2 máy còn lệch nhau hẳn (máy tick "Đọc sách", máy kia tick "Dọn bàn học").
const SYNC_BASE_KEY = 'kidChecklistSyncBase_v1';
// Bản đồng bộ kiểu GỘP (từ 03/10/2026) đọc/ghi dữ liệu ở field RIÊNG `json2`/
// `updatedAt2` của document gia đình — tách hẳn khỏi `json`/`updatedAt` mà bản code
// CŨ (ghi đè nguyên khối) vẫn dùng. Fix bug thật 04/10: 1 máy chưa tắt app từ hôm
// trước (vẫn chạy code cũ trong bộ nhớ) ghi đè bản cũ của nó lên `json`, các máy bản
// mới tưởng là thay đổi hợp lệ nên chấp nhận theo -> mất tick cả ngày. Giờ máy code
// cũ ghi gì cũng không ảnh hưởng; khi nó được mở lại (lên bản mới, chưa có bản gốc)
// thì dữ liệu riêng của nó được gộp hợp vào, không xoá gì. Chỉ đọc `json` khi
// `json2` chưa tồn tại (lần đầu chuyển đổi).
function remoteJsonOf(data){ return data ? (data.json2 || data.json || null) : null; }
let fbApp = null, fbDb = null, fbUnsub = null, syncPushTimer = null;
let syncPushing = false, syncPushAgain = false, syncRetryTimer = null, syncListenerRetryTimer = null;

function getSyncCode(){ return localStorage.getItem(SYNC_CODE_KEY) || null; }
function setSyncCode(code){ localStorage.setItem(SYNC_CODE_KEY, code); }
function clearSyncCode(){ localStorage.removeItem(SYNC_CODE_KEY); }
// Bản gốc giữ trong bộ nhớ, đi đôi với appData của ĐÚNG tab này (không đọc lại từ
// localStorage mỗi lần): tab khác có thể đã ghi bản gốc mới trong khi appData ở đây còn cũ.
let syncBaseRaw = localStorage.getItem(SYNC_BASE_KEY);
function getSyncBase(){
  try{ return syncBaseRaw ? JSON.parse(syncBaseRaw) : null; }
  catch(e){ return null; }
}
function setSyncBase(data){ syncBaseRaw = JSON.stringify(data); localStorage.setItem(SYNC_BASE_KEY, syncBaseRaw); }
function clearSyncBase(){ syncBaseRaw = null; localStorage.removeItem(SYNC_BASE_KEY); }
// Tab khác cùng trình duyệt vừa lưu -> nạp lại cả dữ liệu lẫn bản gốc.
function reloadIfStorageChanged(){
  const raw = localStorage.getItem(STORAGE_KEY);
  if(!raw) return false;
  if(raw === lastStoredRaw){
    if(getSyncCode()) syncBaseRaw = localStorage.getItem(SYNC_BASE_KEY) || syncBaseRaw;
    return false;
  }
  try{
    const next = JSON.parse(raw);
    if(!next || !Array.isArray(next.profiles) || !next.profiles.length) return false;
    const keepActive = appData && appData.activeProfileId;
    appData = next;
    if(keepActive && appData.profiles.some(p=>p.id===keepActive)) appData.activeProfileId = keepActive;
    lastStoredRaw = raw;
    syncBaseRaw = localStorage.getItem(SYNC_BASE_KEY);
    normalizeAppData();
    return true;
  }catch(e){ return false; }
}
// true khi đã nhận bản mới nhất TỪ MÁY CHỦ kể từ lần mở app/mở lại từ nền gần nhất.
let syncFresh = false;
function canUseFreezes(){ return !getSyncCode() || syncFresh; }
// Log chẩn đoán đồng bộ — CHẠY NGẦM, KHÔNG hiện ra giao diện (user không muốn thấy).
// Mỗi máy tự ghi tình trạng của mình, rồi gửi KÈM trong lần đẩy dữ liệu bình thường
// (không tốn thêm lượt ghi Firebase) vào field syncLog.<deviceId> của document gia
// đình — mỗi máy chỉ ghi đè phần của riêng nó. Khi 2 máy lệch nhau, đọc field này
// trên Firestore để biết máy nào mất kết nối/lỗi gì. Máy không có syncLog = đang
// chạy code cũ (trước 03/10/2026).
const SYNC_DEVICE_KEY = 'kidChecklistDeviceId_v1';
const SYNC_DIAG_KEY = 'kidChecklistSyncDiag_v1';
function syncDeviceId(){
  let id = localStorage.getItem(SYNC_DEVICE_KEY);
  if(!id){ id = uid('d'); localStorage.setItem(SYNC_DEVICE_KEY, id); }
  return id;
}
function getSyncDiag(){
  try{ return JSON.parse(localStorage.getItem(SYNC_DIAG_KEY)) || {}; }
  catch(e){ return {}; }
}
function noteSyncDiag(patch, error){
  try{
    const d = Object.assign(getSyncDiag(), patch);
    if(error){
      d.errors = [{ at: Date.now(), where: error.where, code: (error.err && error.err.code) || null,
        msg: String((error.err && error.err.message) || error.err || '').slice(0, 200) }]
        .concat(d.errors || []).slice(0, 10);
    }
    localStorage.setItem(SYNC_DIAG_KEY, JSON.stringify(d));
  }catch(e){}
}

/* ---------- Gộp dữ liệu 3 chiều (base / máy này / mây) ---------- */
// activeProfileId là lựa chọn RIÊNG từng máy (iPad đang xem Múp, điện thoại đang xem
// Nhộng) — không tính là "thay đổi dữ liệu", và luôn giữ nguyên của máy này khi gộp.
function syncComparable(d){
  if(!d) return '';
  const c = Object.assign({}, d);
  delete c.updatedAt;
  delete c.activeProfileId;
  delete c.syncRev;
  return JSON.stringify(c);
}
function hasUnsyncedChanges(){
  const base = getSyncBase();
  return !base || syncComparable(appData) !== syncComparable(base);
}
function isPlainObj(v){ return v !== null && typeof v === 'object' && !Array.isArray(v); }
function sameJson(a, b){ return JSON.stringify(a) === JSON.stringify(b); }
function cloneJson(v){ return v === undefined ? undefined : JSON.parse(JSON.stringify(v)); }
function isIdItem(x){ return isPlainObj(x) && typeof x.id === 'string'; }

// Gộp đệ quy: bên nào đổi so với base thì lấy bên đó; object gộp theo từng key,
// mảng có id (việc, to-do, lịch sử sao, phiếu quà...) gộp theo từng phần tử. Cả 2
// cùng đổi 1 giá trị đơn -> ưu tiên máy này. base = undefined (chưa có bản gốc, VD
// lần đầu chạy bản cập nhật này) -> gộp hợp 2 bên, không bỏ dữ liệu của bên nào.
function merge3(base, local, remote){
  if(sameJson(local, remote)) return cloneJson(local);
  if(base !== undefined && sameJson(local, base)) return cloneJson(remote);
  if(base !== undefined && sameJson(remote, base)) return cloneJson(local);
  if(isPlainObj(local) && isPlainObj(remote)){
    const b = isPlainObj(base) ? base : null;
    const out = {};
    new Set([...Object.keys(local), ...Object.keys(remote)]).forEach(k=>{
      const inL = k in local, inR = k in remote, inB = !!b && (k in b);
      if(inL && inR){ out[k] = merge3(inB ? b[k] : undefined, local[k], remote[k]); return; }
      if(inL){
        if(inB && sameJson(local[k], b[k])) return; // máy kia đã xoá, máy này không đụng tới
        out[k] = cloneJson(local[k]); return;
      }
      if(inB && sameJson(remote[k], b[k])) return;   // máy này đã xoá, máy kia không đụng tới
      out[k] = cloneJson(remote[k]);
    });
    return out;
  }
  if(Array.isArray(local) && Array.isArray(remote) && (local.some(isIdItem) || remote.some(isIdItem))){
    return mergeIdArrays(Array.isArray(base) ? base : [], local, remote);
  }
  return cloneJson(local);
}
function mergeIdArrays(base, local, remote){
  const toMap = arr => new Map(arr.filter(isIdItem).map(x=>[x.id, x]));
  const bMap = toMap(base), lMap = toMap(local), rMap = toMap(remote);
  const idsOf = arr => arr.filter(isIdItem).map(x=>x.id).join('|');
  // Giữ thứ tự của bên có sắp xếp lại; phần tử chỉ 1 bên có thì nối vào sau.
  const primary = (base.length && idsOf(remote) === idsOf(base)) ? local : remote;
  const secondary = primary === local ? remote : local;
  const order = [], seen = new Set();
  [...primary, ...secondary].forEach(x=>{
    if(isIdItem(x) && !seen.has(x.id)){ seen.add(x.id); order.push(x.id); }
  });
  const out = [];
  order.forEach(id=>{
    const l = lMap.get(id), r = rMap.get(id), b = bMap.get(id);
    if(l && r){ out.push(merge3(b, l, r)); return; }
    const only = l || r;
    if(b && sameJson(only, b)) return; // bên kia đã xoá, bên này không sửa gì -> xoá theo
    out.push(cloneJson(only));
  });
  return out;
}

// Chốt lại ngày mà 2 máy ghi khác nhau: mỗi máy tick 1 nửa thì cả 2 đều chốt "chưa xong"
// và không máy nào cộng sao, dù gộp lại là đã xong hết. Gọi TRƯỚC khi tính lại số sao.
function settleMergedDays(p, lp, rp){
  const has = (big, small) => Object.keys(small).every(k=>big[k]);
  const same = (a, b) => has(a, b) && has(b, a);
  const at = (o, f, key) => (o[f] && o[f][key]) || {};
  const allDone = (list, log) => list.length > 0 && list.every(t=>log[t.id]);
  p.todoCompleteDays = p.todoCompleteDays || {};
  new Set([...Object.keys(lp.todoLogs||{}), ...Object.keys(rp.todoLogs||{})]).forEach(key=>{
    const l = at(lp,'todoLogs',key), r = at(rp,'todoLogs',key), m = at(p,'todoLogs',key);
    const lDone = (lp.todoCompleteDays||{})[key], rDone = (rp.todoCompleteDays||{})[key];
    if(same(l, r) && lDone === rDone) return;
    const combined = !same(m, l) && !same(m, r);
    const computed = allDone(todosForDate(dateFromKey(key), p), m);
    if(key === todayKey()){ if(combined || lDone !== rDone) p.todoCompleteDays[key] = computed; return; }
    if((lDone === true && has(m, l)) || (rDone === true && has(m, r))) p.todoCompleteDays[key] = true;
    else if(combined) p.todoCompleteDays[key] = computed;
  });
  p.starDays = p.starDays || {};
  new Set([...Object.keys(lp.logs||{}), ...Object.keys(rp.logs||{})]).forEach(key=>{
    const m = at(p,'logs',key);
    if(same(m, at(lp,'logs',key)) || same(m, at(rp,'logs',key))) return;
    if(p.starDays[key] || (p.dayOffDates||{})[key] || !allDone(tasksForDate(dateFromKey(key), p), m)) return;
    p.starDays[key] = true;
    // id cố định theo ngày để 2 máy cùng chấm thì vẫn chỉ là 1 dòng
    addStarHistory(p, { id:'hc_'+key, type:'complete', dateKey:key, amount:1, reason:'Hoàn thành hết việc trong ngày', emoji:'✅' });
  });
  p.todoBadges = [...new Set([...(lp.todoBadges||[]), ...(rp.todoBadges||[])])].sort((a,b)=>a-b);
}

// Gộp toàn bộ appData + sửa lại các con số "đếm" (sao, ❄️) cho khớp: không gộp
// kiểu "lấy số của 1 bên" vì 2 máy có thể cùng cộng/trừ — tính lại từ lịch sử sao
// và frozenDays (mỗi lần cộng/trừ sao đều có 1 dòng starHistory tương ứng).
function mergeAppData(base, local, remote){
  const merged = merge3(base ? cloneJson(base) : undefined, local, remote);
  const findP = (data, id) => data && Array.isArray(data.profiles) ? data.profiles.find(p=>p.id===id) : null;
  (merged.profiles || []).forEach(p=>{
    const ref = findP(base, p.id) || findP(remote, p.id);
    p.starHistory = Array.isArray(p.starHistory) ? p.starHistory : [];
    const lp = findP(local, p.id), rp = findP(remote, p.id);
    if(lp && rp) settleMergedDays(p, lp, rp);
    // 2 máy cùng chấm sao "hoàn thành" cho 1 ngày -> chỉ giữ 1 dòng
    const seenDays = new Set();
    p.starHistory = p.starHistory.filter(h=>{
      if(h.type !== 'complete') return true;
      if(seenDays.has(h.dateKey)) return false;
      seenDays.add(h.dateKey); return true;
    });
    p.starHistory.sort((a,b)=>(b.at||0)-(a.at||0));
    if(Array.isArray(p.vouchers)) p.vouchers.sort((a,b)=>(b.redeemedAt||0)-(a.redeemedAt||0));
    if(!ref) return;
    const refHist = Array.isArray(ref.starHistory) ? ref.starHistory : [];
    const refIds = new Set(refHist.map(h=>h.id));
    const newIds = new Set(p.starHistory.map(h=>h.id));
    const isFreezeBuy = h => h.emoji === STREAK_FREEZE_EMOJI && h.amount < 0;
    let starDelta = 0, freezeDelta = 0;
    p.starHistory.forEach(h=>{ if(!refIds.has(h.id)){ starDelta += (h.amount||0); if(isFreezeBuy(h)) freezeDelta += 1; } });
    refHist.forEach(h=>{ if(!newIds.has(h.id)){ starDelta -= (h.amount||0); if(isFreezeBuy(h)) freezeDelta -= 1; } });
    p.stars = Math.max(0, (ref.stars||0) + starDelta);
    const refFrozen = ref.frozenDays || {}, newFrozen = p.frozenDays || {};
    Object.keys(newFrozen).forEach(k=>{ if(!refFrozen[k]) freezeDelta -= 1; });
    Object.keys(refFrozen).forEach(k=>{ if(!newFrozen[k]) freezeDelta += 1; });
    p.streakFreezes = Math.max(0, (ref.streakFreezes||0) + freezeDelta);
  });
  if(local && local.activeProfileId && (merged.profiles||[]).some(p=>p.id===local.activeProfileId)){
    merged.activeProfileId = local.activeProfileId;
  }
  return merged;
}

function genSyncCode(){
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // tránh ký tự dễ nhầm 0/O, 1/I/L
  let s = '';
  for(let i=0;i<10;i++) s += chars[Math.floor(Math.random()*chars.length)];
  return s;
}

// KHÔNG bật cache offline của Firestore (enablePersistence): app đã tự lưu ở localStorage
// và tự gộp, còn cache đó từng trả về bản cũ (bug 25/11) và hay hỏng khi iOS cho app ngủ.
function initFirebase(){
  if(fbDb) return true;
  if(typeof firebase === 'undefined' || typeof firebase.firestore !== 'function') return false;
  try{
    fbApp = fbApp || firebase.initializeApp(FIREBASE_CONFIG);
    fbDb = firebase.firestore();
    return true;
  }catch(e){ console.error('Firebase init lỗi', e); return false; }
}
// Mở app lúc mạng chưa kịp có thì thẻ <script> Firebase trong index.html tải hỏng, trước
// đây cả phiên đó không đồng bộ gì. Tải lại rồi bắt đầu đồng bộ như bình thường.
let fbLoading = false, fbLoadRetryTimer = null;
function loadFirebaseScript(name){
  return new Promise((resolve, reject)=>{
    const el = document.createElement('script');
    el.src = `https://www.gstatic.com/firebasejs/10.14.1/firebase-${name}-compat.js`;
    el.onload = resolve;
    el.onerror = ()=>{ el.remove(); reject(new Error('Không tải được firebase-' + name)); };
    document.head.appendChild(el);
  });
}
async function startSync(){
  if(!getSyncCode() || fbLoading) return;
  if(initFirebase()){ startSyncListener(); return; }
  fbLoading = true;
  clearTimeout(fbLoadRetryTimer);
  try{
    if(typeof firebase === 'undefined') await loadFirebaseScript('app');
    if(typeof firebase.firestore !== 'function') await loadFirebaseScript('firestore');
    if(typeof firebase.messaging !== 'function') await loadFirebaseScript('messaging').catch(()=>{});
  }catch(err){ noteSyncDiag({}, { where: 'sdk', err }); }
  fbLoading = false;
  if(initFirebase()){ startSyncListener(); schedulePush(); }
  else fbLoadRetryTimer = setTimeout(startSync, 15000);
}

function syncDocRef(){
  const code = getSyncCode();
  if(!code || !fbDb) return null;
  return fbDb.collection('families').doc(code);
}

// Đẩy lên mây bằng transaction: đọc bản MỚI NHẤT trên mây ngay lúc ghi, gộp phần
// máy này đã sửa (so với bản gốc) vào đó rồi mới ghi — không bao giờ ghi đè nguyên
// khối lên dữ liệu máy khác vừa đẩy. Lỗi (mất mạng...) thì tự thử lại sau; thay
// đổi vẫn nằm an toàn trong localStorage và luôn được nhận ra là "chưa đồng bộ"
// nhờ so với bản gốc (kể cả sau khi tắt/mở lại app).
function pushToCloud(){
  const ref = syncDocRef();
  if(!ref) return;
  if(syncPushing){ syncPushAgain = true; return; }
  reloadIfStorageChanged();
  if(!hasUnsyncedChanges()) return;
  syncPushing = true;
  const run = ++syncPushRun;
  clearTimeout(syncRetryTimer);
  // iOS cho app ngủ giữa chừng thì lần đẩy có thể treo mãi không báo xong/lỗi, chặn mọi
  // lần đẩy sau -> quá 20s thì bỏ và đẩy lại. Đẩy trùng không sao vì luôn gộp.
  clearTimeout(syncPushWatchdog);
  syncPushWatchdog = setTimeout(()=>{ if(run === syncPushRun){ abortStuckPush(); schedulePush(); } }, 20000);
  const localAtPush = cloneJson(appData);
  const base = getSyncBase();
  let pushed = null;
  fbDb.runTransaction(tx => tx.get(ref).then(snap=>{
    if(run !== syncPushRun) throw new Error('Lần đẩy này đã bị thay thế');
    const remoteJson = snap.exists ? remoteJsonOf(snap.data()) : null;
    const remoteNow = remoteJson ? JSON.parse(remoteJson) : null;
    pushed = remoteNow ? mergeAppData(base, localAtPush, remoteNow) : cloneJson(localAtPush);
    pushed.updatedAt = Date.now();
    // Số phiên bản tăng dần mỗi lần ghi (transaction nên không 2 máy nào trùng) —
    // listener dùng để nhận ra bản CŨ HƠN bản gốc và bỏ qua (xem attachSyncListener).
    pushed.syncRev = ((remoteNow && remoteNow.syncRev) || 0) + 1;
    // merge:true — document còn chứa notifyTokens/notifySchedule (dữ liệu thông báo)
    // không thuộc về appData, không được xoá mỗi lần lưu.
    const diag = Object.assign(getSyncDiag(), { ua: navigator.userAgent.slice(0, 160), pushAt: pushed.updatedAt,
      touch: navigator.maxTouchPoints || 0, screen: `${screen.width}x${screen.height}` }); // iPad cũng báo UA "Macintosh" -> phân biệt bằng cảm ứng/màn hình
    tx.set(ref, { json2: JSON.stringify(pushed), updatedAt2: pushed.updatedAt,
      syncLog: { [syncDeviceId()]: diag } }, { merge: true });
  })).then(()=>{
    if(run !== syncPushRun) return;
    noteSyncDiag({ lastPushAt: Date.now() });
    reloadIfStorageChanged();
    // Listener đã nhận bản còn mới hơn (máy khác ghi ngay sau) -> đừng lùi về bản vừa đẩy.
    const curBase = getSyncBase();
    if(curBase && (curBase.syncRev || 0) > pushed.syncRev){
      if(hasUnsyncedChanges()) syncPushAgain = true;
      return;
    }
    // Trong lúc đang đẩy, máy này có thể vừa sửa thêm / vừa nhận bản mới -> gộp tiếp.
    const next = syncComparable(appData) === syncComparable(localAtPush)
      ? pushed : mergeAppData(localAtPush, appData, pushed);
    applySyncedData(next, pushed);
    if(hasUnsyncedChanges()) syncPushAgain = true;
  }).catch(err=>{
    if(run !== syncPushRun) return;
    console.error('Đồng bộ lên mây lỗi', err);
    noteSyncDiag({}, { where: 'push', err });
    syncRetryTimer = setTimeout(pushToCloud, 5000);
  }).finally(()=>{
    if(run !== syncPushRun) return;
    clearTimeout(syncPushWatchdog);
    syncPushing = false;
    if(syncPushAgain){ syncPushAgain = false; schedulePush(); }
  });
}
let syncPushRun = 0, syncPushWatchdog = null;
function abortStuckPush(){
  syncPushRun++; // kết quả của lần đẩy cũ (nếu về muộn) sẽ bị bỏ qua
  clearTimeout(syncPushWatchdog);
  syncPushing = false; syncPushAgain = false;
}
function schedulePush(){
  clearTimeout(syncPushTimer);
  syncPushTimer = setTimeout(pushToCloud, 300); // ngắn để bé tick xong tắt máy ngay vẫn kịp gửi
}

// Thay appData bằng bản đã gộp, giữ nguyên bé đang chọn trên máy này.
// `base` là bản trên mây tương ứng, lưu theo cặp cùng dữ liệu (xem persistAppData).
function applySyncedData(next, base){
  const before = JSON.stringify(appData);
  const keepActive = appData && appData.activeProfileId;
  appData = next;
  if(keepActive && (appData.profiles || []).some(p=>p.id===keepActive)) appData.activeProfileId = keepActive;
  normalizeAppData();
  syncBaseRaw = JSON.stringify(base);
  persistAppData();
  if(JSON.stringify(appData) !== before) renderAll();
}

function startSyncListener(){
  if(!syncDocRef()) return;
  syncFresh = false;
  attachSyncListener();
}
// Gắn (lại) listener nhận thay đổi từ mây. Gọi lại mỗi khi app được mở lên từ nền —
// trên iPad/iPhone, app nằm nền lâu có thể khiến listener "đứng" mà không báo lỗi,
// máy cứ hiển thị dữ liệu cũ (đúng bug 03/10: iPad không thấy việc điện thoại tick).
function attachSyncListener(){
  const ref = syncDocRef();
  if(!ref) return;
  clearTimeout(syncListenerRetryTimer);
  if(fbUnsub){ fbUnsub(); fbUnsub = null; }
  fbUnsub = ref.onSnapshot({ includeMetadataChanges: true }, snap=>{
    // Chỉ tin dữ liệu do máy chủ xác nhận, bỏ qua bản trong bộ nhớ đệm.
    if(snap.metadata.fromCache || snap.metadata.hasPendingWrites) return;
    noteSyncDiag({ lastServerAt: Date.now() });
    receiveRemote(snap.exists ? remoteJsonOf(snap.data()) : null);
  }, err=>{
    // Listener của Firestore chết hẳn sau khi báo lỗi -> tự gắn lại sau ít giây.
    console.error('Lỗi lắng nghe đồng bộ', err);
    noteSyncDiag({}, { where: 'listen', err });
    syncListenerRetryTimer = setTimeout(attachSyncListener, 5000);
  });
}
// Nhận 1 bản do máy chủ xác nhận (từ listener hoặc pullFromServer).
function receiveRemote(json){
  reloadIfStorageChanged();
  if(json) mergeRemoteJson(json);
  if(!syncFresh){
    syncFresh = true;
    renderAll(); // giờ mới đủ dữ liệu để quyết định có dùng ❄️ hay không
    maybeAutoBackup();
  }
}

// ĐƯỜNG NHẬN THỨ HAI, độc lập với listener. Listener là 1 kết nối mở liên tục, iOS hay làm
// nó "đứng" mà không báo lỗi, trong khi GỬI (transaction) là yêu cầu ngắn nên vẫn chạy ->
// máy gửi được mà không nhận được, 2 máy lệch nhau. Khi app đang mở, cứ 20s hỏi thẳng máy
// chủ 1 câu rất nhỏ (chỉ mốc updatedAt2); khác với bản đang có mới tải dữ liệu về và gắn
// lại listener.
const SYNC_POLL_MS = 20000;
let syncPulling = false;
async function fetchFamilyFields(fields){
  const ctl = new AbortController();
  const timer = setTimeout(()=> ctl.abort(), 10000); // tính cả lúc đọc nội dung trả về
  try{
    const mask = fields.map(f=>'mask.fieldPaths=' + f).join('&');
    const res = await fetch(`https://firestore.googleapis.com/v1/projects/${FIREBASE_CONFIG.projectId}/databases/(default)/documents/families/${encodeURIComponent(getSyncCode())}?${mask}&key=${FIREBASE_CONFIG.apiKey}`,
      { cache: 'no-store', signal: ctl.signal });
    if(!res.ok) throw new Error('HTTP ' + res.status);
    return (await res.json()).fields || {};
  } finally { clearTimeout(timer); }
}
async function pullFromServer(){
  const code = getSyncCode();
  if(!code || syncPulling) return;
  syncPulling = true;
  try{
    const head = await fetchFamilyFields(['updatedAt2']);
    if(getSyncCode() !== code) return;
    const v = head.updatedAt2 || {};
    const remoteAt = Number(v.integerValue || v.doubleValue || 0);
    const base = getSyncBase();
    if(base && remoteAt && base.updatedAt === remoteAt){
      receiveRemote(null); // đang có đúng bản mới nhất
    } else {
      const f = await fetchFamilyFields(['json2', 'json']);
      if(getSyncCode() !== code) return;
      const json = (f.json2 && f.json2.stringValue) || (f.json && f.json.stringValue) || null;
      const revBefore = (getSyncBase() || {}).syncRev || 0;
      receiveRemote(json);
      if(((getSyncBase() || {}).syncRev || 0) > revBefore && fbDb){
        noteSyncDiag({ staleListenCount: (getSyncDiag().staleListenCount || 0) + 1, lastStaleListenAt: Date.now() });
        attachSyncListener();
      }
    }
    noteSyncDiag({ lastPullAt: Date.now() });
    if(hasUnsyncedChanges() && !syncPushing) schedulePush();
  }catch(err){
    if(navigator.onLine !== false) noteSyncDiag({}, { where: 'pull', err });
  }finally{ syncPulling = false; }
}
setInterval(()=>{ if(document.visibilityState === 'visible') pullFromServer(); }, SYNC_POLL_MS);

function mergeRemoteJson(json){
    let remoteData;
    try{ remoteData = JSON.parse(json); }
    catch(e){ console.error('Không đọc được dữ liệu đồng bộ', e); return; }
    const base = getSyncBase();
    // Bỏ qua bản CŨ HƠN bản gốc — fix bug thật 25/11: Múp 11 sao đổi phiếu 10 sao,
    // app vẫn hiện 11 sao; đổi thêm lần nữa thì về 0 sao + 2 phiếu. Nguyên nhân:
    // Firestore bật cache offline (enablePersistence), mỗi lần gắn lại listener (mở
    // app từ nền, có mạng lại...) nó trả NGAY bản trong cache — có thể là bản TRƯỚC
    // lần đổi quà (transaction ghi thẳng lên server, không cập nhật cache). Máy coi
    // đó là "dữ liệu mới từ mây" nên quay về 11 sao + nhận bản cũ làm bản gốc; lần
    // đổi sau gộp với bản thật trên mây -> tính 11 - 10 - 10, chặn ở 0.
    if(base && (remoteData.syncRev || 0) < (base.syncRev || 0)){
      if(hasUnsyncedChanges()) schedulePush();
      return;
    }
    if(base && syncComparable(remoteData) === syncComparable(base)){
      if(hasUnsyncedChanges()) schedulePush();
      return; // mây không có gì mới so với lần đồng bộ trước
    }
    const needMerge = hasUnsyncedChanges();
    if(needMerge) noteSyncDiag({ mergeCount: (getSyncDiag().mergeCount || 0) + 1, lastMergeAt: Date.now() });
    const next = needMerge ? mergeAppData(base, appData, remoteData) : remoteData;
    applySyncedData(next, remoteData);
    if(hasUnsyncedChanges()) schedulePush();
}
function resyncNow(){
  if(!getSyncCode()) return;
  syncFresh = false;
  pullFromServer();
  if(!fbDb){ startSync(); return; }
  noteSyncDiag({ lastResumeAt: Date.now() });
  abortStuckPush(); // lần đẩy dở từ trước khi app ngủ coi như bỏ, đẩy lại từ đầu
  attachSyncListener();
  schedulePush();
}
// App để mở qua đêm: sang ngày mới thì vẽ lại + lấy lại dữ liệu từ mây.
let currentDayKey = todayKey();
function checkDayRollover(){
  if(todayKey() === currentDayKey) return false;
  currentDayKey = todayKey();
  if(reloadForUpdate()) return true;
  reloadIfStorageChanged();
  resyncNow();
  renderAll();
  return true;
}
setInterval(()=>{ if(document.visibilityState === 'visible') checkDayRollover(); }, 30000);

// Có bản app mới: tải lại khi app đang ẩn / vừa mở lên, để không máy nào chạy mãi code cũ
// trong bộ nhớ. Dữ liệu luôn đã lưu ở localStorage nên tải lại không mất gì.
let updateReady = false;
function reloadForUpdate(){
  if(!updateReady) return false;
  updateReady = false;
  location.reload();
  return true;
}
document.addEventListener('visibilitychange', ()=>{
  if(document.visibilityState === 'visible'){
    if(reloadForUpdate()) return;
    if('serviceWorker' in navigator) navigator.serviceWorker.getRegistration().then(r=> r && r.update()).catch(()=>{});
    if(checkDayRollover()) return;
    // Thứ tự quan trọng: nạp bản mới nhất + gắn lại đồng bộ (syncFresh = false) TRƯỚC khi
    // vẽ, để không trừ ❄️ theo dữ liệu cũ.
    reloadIfStorageChanged();
    resyncNow();
    renderAll();
  } else if(getSyncCode() && fbDb && hasUnsyncedChanges()){
    clearTimeout(syncPushTimer); pushToCloud(); // sắp tắt/ẩn app: đẩy ngay
  }
});
window.addEventListener('online', resyncNow);
// Nhiều tab cùng 1 trình duyệt dùng chung localStorage nhưng appData trong bộ nhớ thì
// riêng. Tab khác vừa lưu -> nạp lại ngay bản mới nhất.
window.addEventListener('storage', e=>{
  if(e.key !== STORAGE_KEY && e.key !== SYNC_BASE_KEY) return;
  if(reloadIfStorageChanged()) renderAll();
});
window.addEventListener('pageshow', e=>{
  if(!e.persisted) return;
  reloadIfStorageChanged(); resyncNow(); renderAll();
});

function createSyncCodeFlow(){
  if(!confirm('Tạo mã đồng bộ mới? Toàn bộ dữ liệu hiện tại trên máy này sẽ được tải lên để chia sẻ với các thiết bị khác.')) return;
  if(!initFirebase()){ alert('Không tải được thư viện đồng bộ. Kiểm tra kết nối mạng rồi thử lại nhé.'); return; }
  const code = genSyncCode();
  setSyncCode(code);
  appData.updatedAt = Date.now();
  syncDocRef().set({ json2: JSON.stringify(appData), updatedAt2: appData.updatedAt })
    .then(()=>{
      setSyncBase(appData);
      startSyncListener();
      renderSyncSettings();
      alert(`Đã tạo mã đồng bộ: ${code}\n\nGhi lại mã này và nhập vào các thiết bị khác (trong Cài đặt → Đồng bộ nhiều thiết bị) để dùng chung dữ liệu nhé!`);
    })
    .catch(err=>{
      clearSyncCode();
      alert('Không tạo được đồng bộ, kiểm tra lại kết nối mạng. Lỗi: ' + err.message);
    });
}

function joinSyncCodeFlow(){
  const codeInput = document.getElementById('syncJoinInput');
  const code = (codeInput.value || '').trim().toUpperCase();
  if(!code){ alert('Nhập mã đồng bộ nhé!'); return; }
  if(!confirm('Kết nối sẽ TẢI dữ liệu từ mã này về và THAY THẾ toàn bộ dữ liệu hiện có trên máy này. Chắc chắn tiếp tục?')) return;
  if(!initFirebase()){ alert('Không tải được thư viện đồng bộ. Kiểm tra kết nối mạng rồi thử lại nhé.'); return; }
  fbDb.collection('families').doc(code).get().then(snap=>{
    if(!snap.exists || !remoteJsonOf(snap.data())){
      alert('Không tìm thấy mã đồng bộ này. Kiểm tra lại mã nhé.');
      return;
    }
    try{
      appData = JSON.parse(remoteJsonOf(snap.data()));
      setSyncCode(code);
      setSyncBase(appData); // vừa thay toàn bộ bằng bản mây -> đây chính là bản gốc
      normalizeAppData();
      persistAppData();
      startSyncListener();
      renderAll();
      renderSyncSettings();
      alert('Kết nối thành công! Dữ liệu đã được đồng bộ.');
    }catch(e){
      alert('Dữ liệu của mã này bị lỗi, không đọc được.');
    }
  }).catch(err=>{
    alert('Không kết nối được, kiểm tra mạng rồi thử lại. Lỗi: ' + err.message);
  });
}

function stopSyncFlow(){
  if(!confirm('Ngừng đồng bộ? Dữ liệu trên máy này vẫn được giữ nguyên, chỉ không còn tự động cập nhật qua các thiết bị khác nữa.')) return;
  if(fbUnsub){ fbUnsub(); fbUnsub = null; }
  clearSyncCode();
  clearSyncBase();
  renderSyncSettings();
}

/* ---------- Sao lưu tự động hàng tuần lên Firebase (khi đã bật đồng bộ) ---------- */
function currentWeekKey(){
  return toKey(startOfWeek(todayDate()));
}
function backupDocRef(){
  const code = getSyncCode();
  if(!code || !fbDb) return null;
  return fbDb.collection('backups').doc(code);
}
function fmtDateFull(ts){
  const d = new Date(ts);
  if(isNaN(d.getTime())) return '';
  return `${pad(d.getDate())}/${pad(d.getMonth()+1)}/${d.getFullYear()}`;
}
function maybeAutoBackup(){
  const ref = backupDocRef();
  if(!ref) return;
  const weekKey = currentWeekKey();
  ref.get().then(snap=>{
    const data = snap.exists ? snap.data() : null;
    if(data && data.weekKey === weekKey) return; // tuần này đã sao lưu rồi
    // Ghi đè lên đúng 1 document — bản sao lưu mới thay thế bản cũ, không giữ lịch sử nhiều bản
    return ref.set({ weekKey, json: JSON.stringify(appData), createdAt: Date.now() });
  }).then(()=> renderSyncSettings())
    .catch(err=> console.error('Sao lưu tự động lên mây lỗi', err));
}

function restoreFromBackupFlow(){
  const ref = backupDocRef();
  if(!ref) return;
  ref.get().then(snap=>{
    if(!snap.exists || !snap.data() || !snap.data().json){
      alert('Chưa có bản sao lưu tự động nào trên mây.');
      return;
    }
    const data = snap.data();
    if(!confirm(`Khôi phục bản sao lưu ngày ${fmtDateFull(data.createdAt)}? Dữ liệu hiện tại trên máy này sẽ bị THAY THẾ.`)) return;
    try{
      appData = JSON.parse(data.json);
      normalizeAppData();
      saveAppData();
      renderAll();
      renderSyncSettings();
      alert('Đã khôi phục xong!');
    }catch(e){
      alert('Bản sao lưu bị lỗi, không đọc được.');
    }
  }).catch(err=>{
    alert('Không kết nối được, kiểm tra mạng rồi thử lại. Lỗi: ' + err.message);
  });
}
function requestRestoreFromBackup(){
  if(!appData.parentPin){ openPinSetupModal(restoreFromBackupFlow); } else { openPinVerifyModal(restoreFromBackupFlow); }
}

function renderSyncSettings(){
  const areaEl = document.getElementById('syncSetupArea');
  const statusEl = document.getElementById('syncStatusText');
  if(!areaEl || !statusEl) return;
  const code = getSyncCode();
  if(!code){
    statusEl.textContent = '⚪ Chưa bật đồng bộ — dữ liệu chỉ đang lưu trên máy này.';
    areaEl.innerHTML = `
      <button class="add-btn" id="syncCreateBtn" style="margin-bottom:14px">🆕 Tạo mã đồng bộ (thiết bị đầu tiên)</button>
      <div style="text-align:center;color:var(--muted);font-size:12px;margin:2px 0 10px">hoặc</div>
      <div class="field">
        <label>Nhập mã đồng bộ từ thiết bị khác</label>
        <input type="text" id="syncJoinInput" placeholder="VD: A1B2C3D4E5" style="text-transform:uppercase">
      </div>
      <button class="add-btn" id="syncJoinBtn">🔗 Kết nối</button>
    `;
    document.getElementById('syncCreateBtn').addEventListener('click', createSyncCodeFlow);
    document.getElementById('syncJoinBtn').addEventListener('click', ()=>{
      if(!appData.parentPin){ openPinSetupModal(joinSyncCodeFlow); } else { openPinVerifyModal(joinSyncCodeFlow); }
    });
  } else {
    statusEl.textContent = '🟢 Đã bật đồng bộ nhiều thiết bị.';
    areaEl.innerHTML = `
      <div class="field">
        <label>Mã đồng bộ của gia đình bạn (nhập mã này trên thiết bị khác)</label>
        <input type="text" id="syncCodeDisplay" value="${code}" readonly style="font-weight:800;letter-spacing:2px;text-align:center">
      </div>
      <button class="btn-secondary" id="syncCopyBtn" style="width:100%;margin-bottom:10px">📋 Sao chép mã</button>
      <div class="modal-hint" id="syncBackupStatus" style="margin-top:0">📦 Sao lưu tự động hàng tuần: đang kiểm tra…</div>
      <button class="btn-secondary" id="syncRestoreBtn" style="width:100%;margin-bottom:10px">🗄️ Khôi phục bản sao lưu tự động</button>
      <button class="btn-danger-outline" id="syncStopBtn" style="width:100%">🔌 Ngừng đồng bộ trên máy này</button>
    `;
    document.getElementById('syncCopyBtn').addEventListener('click', ()=>{
      const input = document.getElementById('syncCodeDisplay');
      input.select();
      if(navigator.clipboard) navigator.clipboard.writeText(code).catch(()=>{});
      alert('Đã sao chép mã: ' + code);
    });
    document.getElementById('syncRestoreBtn').addEventListener('click', requestRestoreFromBackup);
    document.getElementById('syncStopBtn').addEventListener('click', stopSyncFlow);

    const ref = backupDocRef();
    if(ref){
      ref.get().then(snap=>{
        const el = document.getElementById('syncBackupStatus');
        if(!el) return;
        if(snap.exists && snap.data() && snap.data().createdAt){
          el.textContent = `📦 Sao lưu tự động gần nhất: ${fmtDateFull(snap.data().createdAt)} (tuần trước sẽ tự bị thay khi có bản mới)`;
        } else {
          el.textContent = '📦 Chưa có bản sao lưu tự động nào (sẽ tạo trong lần mở app đầu tuần tới).';
        }
      }).catch(()=>{
        const el = document.getElementById('syncBackupStatus');
        if(el) el.textContent = '📦 Không kiểm tra được trạng thái sao lưu (kiểm tra mạng).';
      });
    }
  }
}

/* ---------- Thông báo nhắc nhở (đẩy qua Firebase Cloud Messaging) ----------
   Cần bật Đồng bộ nhiều thiết bị trước (dùng chung mã gia đình để biết gửi cho ai).
   Server gửi thông báo là 1 GitHub Actions chạy theo lịch, xem .github/workflows/send-reminders.yml */
const NOTIFY_VAPID_KEY = "BGT_c2_UxBqrlKiEd51rPv88WNck8-mE4bTxMFk7Tt46tu2y3A2rETHUtzqSQA84Ct0HDNfH_K_qCr8xwxtjDbQ";
const NOTIFY_ENABLED_KEY = 'kidChecklistNotifyEnabled_v1';
const NOTIFY_TOKEN_KEY = 'kidChecklistNotifyToken_v1';

function notifyEnabledLocally(){ return localStorage.getItem(NOTIFY_ENABLED_KEY) === '1'; }

function renderNotifyCard(){
  const statusEl = document.getElementById('notifyStatusText');
  const btnEl = document.getElementById('notifyEnableBtn');
  if(!statusEl || !btnEl) return;
  btnEl.style.width = '100%';
  if(!getSyncCode()){
    statusEl.textContent = '⚪ Cần bật "Đồng bộ nhiều thiết bị" ở trên trước nhé.';
    btnEl.disabled = true;
    btnEl.style.opacity = '0.5';
    btnEl.className = 'add-btn';
    btnEl.textContent = '🔔 Bật thông báo trên máy này';
    return;
  }
  btnEl.disabled = false;
  btnEl.style.opacity = '1';
  const perm = ('Notification' in window) ? Notification.permission : 'denied';
  const enabled = perm === 'granted' && notifyEnabledLocally();
  if(perm === 'denied' && notifyEnabledLocally()){
    statusEl.textContent = '🔴 Thông báo đang bị chặn — vào Cài đặt của máy (mục Thông báo cho app này) để bật lại.';
  } else if(enabled){
    statusEl.textContent = '🟢 Đã bật thông báo trên máy này.';
  } else {
    statusEl.textContent = '⚪ Chưa bật thông báo trên máy này.';
  }
  btnEl.className = enabled ? 'btn-danger-outline' : 'add-btn';
  btnEl.textContent = enabled ? '🔕 Tắt thông báo trên máy này' : '🔔 Bật thông báo trên máy này';
}

function toggleNotificationsFlow(){
  if(notifyEnabledLocally()) disableNotificationsFlow();
  else enableNotificationsFlow();
}

async function disableNotificationsFlow(){
  if(!confirm('Tắt thông báo nhắc nhở trên máy này?')) return;
  try{
    const token = localStorage.getItem(NOTIFY_TOKEN_KEY);
    const ref = syncDocRef();
    if(ref && token && typeof firebase !== 'undefined' && firebase.firestore){
      await ref.set({ notifyTokens: firebase.firestore.FieldValue.arrayRemove(token) }, { merge: true }).catch(()=>{});
    }
    // Cố huỷ đăng ký ở tầng trình duyệt luôn — không bắt buộc phải thành công.
    try{
      if(initFirebase() && typeof firebase.messaging === 'function'){
        await firebase.messaging().deleteToken().catch(()=>{});
      }
    }catch(e){ /* bỏ qua */ }
    localStorage.removeItem(NOTIFY_ENABLED_KEY);
    localStorage.removeItem(NOTIFY_TOKEN_KEY);
    renderNotifyCard();
    alert('Đã tắt thông báo trên máy này.');
  }catch(err){
    console.error('Tắt thông báo lỗi', err);
    alert('Không tắt được, kiểm tra mạng rồi thử lại. Lỗi: ' + (err && err.message ? err.message : err));
  }
}

function withTimeout(promise, ms, label){
  return Promise.race([
    promise,
    new Promise((_, reject)=> setTimeout(()=> reject(new Error(`Quá thời gian chờ (${label})`)), ms))
  ]);
}

async function enableNotificationsFlow(){
  try{
    if(!getSyncCode()){ alert('Cần bật "Đồng bộ nhiều thiết bị" trước khi bật thông báo nhé.'); return; }
    if(!('Notification' in window) || !('serviceWorker' in navigator)){
      alert('Máy/trình duyệt này không hỗ trợ thông báo đẩy.');
      return;
    }
    if(!initFirebase() || typeof firebase.messaging !== 'function'){
      alert('Không tải được thư viện thông báo. Kiểm tra kết nối mạng rồi thử lại nhé.');
      return;
    }

    const perm = await Notification.requestPermission();
    if(perm !== 'granted'){
      alert('Bạn chưa cho phép gửi thông báo, nên app sẽ không nhắc được nhé. Có thể bật lại trong Cài đặt của máy.');
      renderNotifyCard();
      return;
    }

    const reg = await withTimeout(navigator.serviceWorker.ready, 8000, 'chờ service worker sẵn sàng');

    let messaging;
    try{
      messaging = firebase.messaging();
    }catch(e){
      alert('Thiết bị này chưa hỗ trợ thông báo đẩy qua Firebase. Lỗi: ' + (e && e.message ? e.message : e));
      return;
    }

    const token = await withTimeout(
      messaging.getToken({ vapidKey: NOTIFY_VAPID_KEY, serviceWorkerRegistration: reg }),
      15000, 'lấy mã thiết bị'
    );
    if(!token){ alert('Không lấy được mã thiết bị, thử lại nhé.'); return; }

    const ref = syncDocRef();
    if(!ref){ alert('Chưa bật đồng bộ.'); return; }

    await withTimeout(
      ref.set({ notifyTokens: firebase.firestore.FieldValue.arrayUnion(token) }, { merge: true }),
      10000, 'lưu lên máy chủ'
    );

    localStorage.setItem(NOTIFY_ENABLED_KEY, '1');
    localStorage.setItem(NOTIFY_TOKEN_KEY, token);
    renderNotifyCard();
    alert('Đã bật thông báo nhắc nhở trên máy này! 🔔');
  }catch(err){
    console.error('Bật thông báo lỗi', err);
    alert('Không bật được thông báo. Lỗi: ' + (err && (err.code || err.message) ? (err.code || err.message) : err));
  }
}

startSync();
pullFromServer();

// ===== Giao diện Sáng/Tối =====
// Lưu riêng từng máy (không nằm trong appData, không đồng bộ Firebase) — máy của bé
// để Sáng, máy Bố/Mẹ để Tối vẫn được. Mặc định 'light'. Script nhỏ trong <head> của
// index.html cũng đọc key này để áp theme trước khi vẽ trang.
const THEME_KEY = 'kidChecklistTheme';
const THEME_COLORS = { light:'#fff8ec', dark:'#1e1b2e' };
const darkMediaQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

function getThemePref(){
  try{ return localStorage.getItem(THEME_KEY) || 'light'; }catch(e){ return 'light'; }
}
function applyTheme(){
  const pref = getThemePref();
  const mode = (pref === 'dark' || (pref === 'auto' && darkMediaQuery && darkMediaQuery.matches)) ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', mode);
  const cs = document.querySelector('meta[name="color-scheme"]');
  if(cs) cs.setAttribute('content', mode);
  const tc = document.querySelector('meta[name="theme-color"]');
  if(tc) tc.setAttribute('content', THEME_COLORS[mode]);
  document.querySelectorAll('#themeTabs .seg-btn').forEach(b=>{
    b.classList.toggle('on', b.dataset.themePref === pref);
  });
}
function setThemePref(pref){
  try{ localStorage.setItem(THEME_KEY, pref); }catch(e){}
  applyTheme();
}
// Chế độ "Theo máy": đổi theo ngay khi người dùng bật/tắt Dark Mode của hệ thống.
if(darkMediaQuery){
  const onSystemThemeChange = ()=>{ if(getThemePref() === 'auto') applyTheme(); };
  if(darkMediaQuery.addEventListener) darkMediaQuery.addEventListener('change', onSystemThemeChange);
  else if(darkMediaQuery.addListener) darkMediaQuery.addListener(onSystemThemeChange);
}

document.addEventListener('DOMContentLoaded', ()=>{
  // renderAll() (không phải chỉ renderToday()) để ❄️ Đóng băng streak được dùng ngay
  // lúc mở app — fix bug thật 22/10: Nhộng có sẵn ❄️ nhưng mở app vẫn mất streak hôm
  // qua, vì applyStreakFreezes() chỉ nằm trong renderAll() mà lúc mở app không gọi.
  renderAll();

  document.getElementById('emojiPickerCloseBtn').addEventListener('click', closeEmojiPickerModal);
  document.getElementById('emojiPickerModal').addEventListener('click', (e)=>{
    if(e.target.id === 'emojiPickerModal') closeEmojiPickerModal();
  });

  applyTheme();
  document.querySelectorAll('#themeTabs .seg-btn').forEach(b=>{
    b.addEventListener('click', ()=> setThemePref(b.dataset.themePref));
  });

  // Hiện thông báo (nếu có) cho lần đối chiếu sao lúc mở app ở trên — để dành tới
  // đây vì lúc đó DOM (modal) chưa sẵn sàng.
  if(startupStarReconcileResult === 'awarded') celebrate();
  else if(startupStarReconcileResult === 'revoked') notifyStarRevoked();

  document.querySelectorAll('.tabbar button').forEach(b=>{
    b.addEventListener('click', ()=> switchTab(b.dataset.tab));
  });

  document.getElementById('switchAvatarToday').addEventListener('click', ()=> switchTab('picker'));
  document.getElementById('backFromPicker').addEventListener('click', ()=> switchTab('today'));
  document.getElementById('openDataManageBtn').addEventListener('click', ()=> switchTab('datamanage'));
  document.getElementById('backFromDataManage').addEventListener('click', ()=> switchTab('settings'));
  document.getElementById('statsStars').addEventListener('click', ()=> switchTab('history'));
  document.getElementById('backFromHistory').addEventListener('click', ()=> switchTab('stats'));
  document.getElementById('openStatsBtn').addEventListener('click', ()=> switchTab('stats'));
  document.getElementById('backFromStats').addEventListener('click', ()=> switchTab('today'));
  document.getElementById('notifyEnableBtn').addEventListener('click', toggleNotificationsFlow);

  document.getElementById('childNameInput').addEventListener('change', (e)=>{
    activeProfile().name = e.target.value.trim() || 'Bé';
    saveAppData();
  });

  document.getElementById('datePickerPrevBtn').addEventListener('click', ()=> shiftDatePickerMonth(-1));
  document.getElementById('datePickerNextBtn').addEventListener('click', ()=> shiftDatePickerMonth(1));
  document.getElementById('datePickerCancelBtn').addEventListener('click', closeDatePicker);
  document.getElementById('taskOnceDateBtn').addEventListener('click', ()=>{
    openDatePicker(document.getElementById('taskOnceDateInput').value, todayKey(), (key)=>{
      setOnceDateValue('taskOnceDateInput', 'taskOnceDateBtn', key);
    });
  });
  document.getElementById('todoOnceDateBtn').addEventListener('click', ()=>{
    openDatePicker(document.getElementById('todoOnceDateInput').value, todayKey(), (key)=>{
      setOnceDateValue('todoOnceDateInput', 'todoOnceDateBtn', key);
    });
  });
  document.getElementById('homeworkDueDateBtn').addEventListener('click', ()=>{
    openDatePicker(document.getElementById('homeworkDueDateInput').value, todayKey(), (key)=>{
      setOnceDateValue('homeworkDueDateInput', 'homeworkDueDateBtn', key);
    });
  });

  document.getElementById('addTaskBtn').addEventListener('click', ()=>openTaskModal(null));
  document.getElementById('addTodoBtn').addEventListener('click', ()=>openTodoModal(null));
  document.getElementById('addHomeworkBtn').addEventListener('click', ()=>openHomeworkModal(null));
  document.getElementById('homeworkCancelBtn').addEventListener('click', closeHomeworkModal);
  document.getElementById('homeworkSaveBtn').addEventListener('click', saveHomeworkModal);
  document.getElementById('todoCancelBtn').addEventListener('click', closeTodoModal);
  document.getElementById('todoSaveBtn').addEventListener('click', saveTodoModal);
  document.querySelectorAll('#todoScheduleTypeTabs .seg-btn').forEach(btn=>{
    btn.addEventListener('click', ()=> setTodoScheduleType(btn.dataset.type));
  });
  document.getElementById('addClassBtn').addEventListener('click', ()=>openClassModal(null));
  document.getElementById('classCancelBtn').addEventListener('click', closeClassModal);
  document.getElementById('classSaveBtn').addEventListener('click', saveClassModal);
  document.getElementById('addRewardBtn').addEventListener('click', ()=>openRewardModal(null));
  document.getElementById('taskCancelBtn').addEventListener('click', closeTaskModal);
  document.getElementById('taskSaveBtn').addEventListener('click', saveTaskModal);
  document.querySelectorAll('#taskScheduleTypeTabs .seg-btn').forEach(btn=>{
    btn.addEventListener('click', ()=> setTaskScheduleType(btn.dataset.type));
  });
  document.getElementById('rewardCancelBtn').addEventListener('click', closeRewardModal);
  document.getElementById('rewardSaveBtn').addEventListener('click', saveRewardModal);
  document.getElementById('profileCancelBtn').addEventListener('click', closeProfileModal);
  document.getElementById('profileSaveBtn').addEventListener('click', saveProfileModal);
  document.querySelectorAll('#petTabs .seg-btn').forEach(b=> b.addEventListener('click', ()=> choosePet(b.dataset.pet)));
  document.getElementById('giftBoxImg').addEventListener('click', tapGiftBox);
  document.getElementById('giftBoxOpenBtn').addEventListener('click', tapGiftBox);
  document.getElementById('giftBoxCloseBtn').addEventListener('click', closeGiftBoxModal);
  document.getElementById('milestoneCancelBtn').addEventListener('click', closeMilestoneModal);
  document.getElementById('milestoneSaveBtn').addEventListener('click', saveMilestoneModal);
  document.getElementById('celebrateCloseBtn').addEventListener('click', ()=>{
    document.getElementById('celebrateModal').classList.remove('open');
  });

  // Quản lý sao (Bố/Mẹ) — Tặng / Thu hồi / Đổi thưởng — yêu cầu mã PIN
  document.getElementById('starManageBtn').addEventListener('click', ()=>{
    if(!appData.parentPin){
      openPinSetupModal(()=> openStarManageModal('gift'));
    } else {
      openPinVerifyModal(()=> openStarManageModal('gift'));
    }
  });
  document.getElementById('starsBadge').addEventListener('click', openChildRedeemModal);
  document.getElementById('childRedeemCloseBtn').addEventListener('click', closeChildRedeemModal);
  document.getElementById('giftVoucherBtn').addEventListener('click', ()=>{
    if(!appData.parentPin){
      openPinSetupModal(()=> openGiftVoucherModal());
    } else {
      openPinVerifyModal(()=> openGiftVoucherModal());
    }
  });
  document.getElementById('giftVoucherCancelBtn').addEventListener('click', closeGiftVoucherModal);
  document.getElementById('giftVoucherSaveBtn').addEventListener('click', saveGiftVoucherModal);

  document.getElementById('todoDayDetailCloseBtn').addEventListener('click', ()=>{
    document.getElementById('todoDayDetailModal').classList.remove('open');
  });

  // Lịch theo dõi to-do — lùi/tiến xem tháng trước/sau
  document.getElementById('todoCalPrevBtn').addEventListener('click', ()=> shiftTodoCalMonth(-1));
  document.getElementById('todoCalNextBtn').addEventListener('click', ()=> shiftTodoCalMonth(1));
  document.getElementById('statsWeekPrevBtn').addEventListener('click', ()=> shiftStatsWeek(-1));
  document.getElementById('statsWeekNextBtn').addEventListener('click', ()=> shiftStatsWeek(1));

  document.getElementById('managePinBtn').addEventListener('click', ()=>{
    if(appData.parentPin){
      openPinVerifyModal(()=> openPinSetupModal(null));
    } else {
      openPinSetupModal(null);
    }
  });

  // Ngày nghỉ (Bố/Mẹ) — quản lý qua lịch tháng, yêu cầu mã PIN để mở
  document.getElementById('manageDayOffBtn').addEventListener('click', requestManageDayOff);
  document.getElementById('dayOffCalCloseBtn').addEventListener('click', closeDayOffCalModal);
  document.getElementById('dayOffCalPrevBtn').addEventListener('click', ()=> shiftDayOffCalMonth(-1));
  document.getElementById('dayOffCalNextBtn').addEventListener('click', ()=> shiftDayOffCalMonth(1));

  // Sao lưu dữ liệu: xuất không cần PIN (chỉ đọc), nhập cần PIN vì sẽ ghi đè toàn bộ data
  document.getElementById('exportDataBtn').addEventListener('click', exportData);
  document.getElementById('importDataBtn').addEventListener('click', ()=>{
    const openPicker = ()=> document.getElementById('importFileInput').click();
    if(!appData.parentPin){
      openPinSetupModal(openPicker);
    } else {
      openPinVerifyModal(openPicker);
    }
  });
  document.getElementById('importFileInput').addEventListener('change', (e)=>{
    const file = e.target.files[0];
    if(file) importDataFile(file);
    e.target.value = '';
  });

  document.getElementById('pinSetupCancelBtn').addEventListener('click', closePinSetupModal);
  document.getElementById('pinSetupSaveBtn').addEventListener('click', savePinSetup);
  document.getElementById('pinSetupConfirmInput').addEventListener('keydown', (e)=>{ if(e.key==='Enter') savePinSetup(); });

  document.getElementById('pinVerifyCancelBtn').addEventListener('click', closePinVerifyModal);
  document.getElementById('pinVerifySubmitBtn').addEventListener('click', submitPinVerify);
  document.getElementById('pinVerifyInput').addEventListener('keydown', (e)=>{ if(e.key==='Enter') submitPinVerify(); });

  document.getElementById('starManageCancelBtn').addEventListener('click', closeStarManageModal);
  document.getElementById('starManageSaveBtn').addEventListener('click', submitStarManage);
  document.querySelectorAll('#starManageTabs .seg-btn').forEach(btn=>{
    btn.addEventListener('click', ()=> setStarManageMode(btn.dataset.mode));
  });
  document.querySelectorAll('#starAmountQuick .day-chip').forEach(chip=>{
    chip.addEventListener('click', ()=>{
      document.querySelectorAll('#starAmountQuick .day-chip').forEach(c=>c.classList.remove('on'));
      chip.classList.add('on');
      document.getElementById('starAmountInput').value = chip.dataset.amt;
    });
  });

  // Register service worker for offline/installable support
  if('serviceWorker' in navigator){
    const hadController = !!navigator.serviceWorker.controller; // lần cài đầu tiên không cần tải lại
    navigator.serviceWorker.addEventListener('controllerchange', ()=>{
      if(!hadController) return;
      updateReady = true;
      if(document.visibilityState === 'hidden') reloadForUpdate();
    });
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(()=>{});
  }
});
