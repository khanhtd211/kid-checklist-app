# Tiến độ dự án — Kid Checklist

> Nhật ký cập nhật theo phiên làm việc, mới nhất lên đầu. Chạy `/update-progress`
> (skill `init-context`) cuối mỗi phiên có tiến triển để giữ file này luôn mới.

## Đã hoàn thành

_(tính đến 26/12/2026)_

- **[26/12/2026] Hộp quà theo mốc chuỗi to-do (SW v104).** Mỗi mốc huy hiệu có 1 hộp: đạt
  mốc thì bé tự bấm mở, sao + phiếu quà tự cộng (`openMilestoneGift()`), mỗi mốc 1 lần.
  Bố/Mẹ sửa quà ở Cài đặt → 🎁 Hộp quà theo chuỗi To-do; chưa sửa thì dùng
  `defaultMilestoneStars()` (100 ngày = 10 sao, 150 = 15, 365 = 50).
  - Dữ liệu: `milestoneGifts` (quà đặt), `milestoneOpened` (đã mở). Mốc dưới 100 đạt từ
    trước coi như đã thưởng tay, không mở lại được.
  - id cố định `hm_<ngày>` / `vm_<ngày>` để 2 máy cùng mở vẫn chỉ cộng 1 lần khi gộp.
  - Hình ở `img/gift/` (gỗ, bạc, vàng, tím hoàng gia), không precache trong `sw.js`.
- **[26/12/2026] Thú cưng ở trang To-do (SW v105), user đã duyệt mẫu.** Rồng / kỳ lân, bé tự
  chọn, đổi được ở Cài đặt. 6 giai đoạn theo mốc cao nhất đã đạt (0/7/30/100/200/365 ngày,
  `petStage()`), đứt chuỗi không nhỏ lại. Còn to-do thì ngủ, xong hết hoặc ngày nghỉ thì thức.
  - CỐ Ý không phải game (yêu cầu của user): không bấm được, không cho ăn, không thông báo.
  - Field `profile.pet` chỉ có sau khi bé chọn; KHÔNG khởi tạo null trong `normalizeAppData()`
    vì khi gộp, máy cập nhật sau sẽ xoá mất lựa chọn ở máy khác.
  - Hình ở `img/pet/` (`-ngu` = dáng ngủ), không precache. Prompt gen: `thiet-ke/PROMPTS.md`.

- **[26/12/2026] Thêm mốc huy hiệu to-do sau 100 ngày + rà lỗi toàn app (SW v103).**
  Mốc mới: 150, 200, 250, 300, 365, 400, 500... 1000 ngày, sau đó cứ 100 ngày 1 mốc
  (tới 4000). Màn hình chỉ hiện huy hiệu đã đạt + 3 mốc kế tiếp (`LOCKED_BADGES_SHOWN`).
  Chuỗi ngày trước đây bị chặn ở 1000, đã nâng. Lỗi đã sửa:
  - Sinh sao vô hạn: tick đủ → tiêu hết sao → bỏ tick → tick lại được +1. Giờ sao đã
    tiêu thì không thu hồi, nên tick lại không được cộng nữa.
  - Ngày nghỉ: mở lại app vẫn được cộng sao; ghi bài tập cũng cộng sao; bỏ đánh dấu
    nhầm không trả lại sao; ngày đã dùng ❄️ không được hoàn ❄️; vẫn bị gửi nhắc nhở.
  - ❄️ bị trừ dù không cứu được chuỗi (chưa có chuỗi, hoặc lỡ nhiều ngày hơn số ❄️).
  - Thu hồi nhiều hơn số sao đang có: lịch sử ghi sai số, gộp nhiều máy tính lệch sao.
  - Thống kê: việc "1 lần" không hiện/không tính thiếu mà dòng của nó nằm mãi; việc mới
    thêm bị tính "thiếu" cho các ngày trước đó (thêm `createdAt` cho việc).
  - Không sửa được nội dung bài tập quá hạn nếu không đổi ngày; form sửa bị treo khi mục
    vừa bị xoá ở máy khác; tên có dấu nháy kép làm vỡ chú thích.

- **[23/12/2026] Fix mất ❄️ oan + mất tick khi đồng bộ (SW v102).** Báo lỗi: Nhộng làm
  hết to-do hôm trước, app ghi đủ việc mà vẫn mất ❄️. Đã tái hiện bằng giả lập nhiều máy
  chạy `app.js` thật; user xác nhận bản sửa đã tự hoàn lại cho Nhộng. Các lỗi đã sửa:
  - Máy gửi được mà không nhận được: listener Firestore có thể "đứng" im trên iOS. Thêm
    đường nhận thứ hai qua REST (`pullFromServer`, 20s/lần khi app đang mở + ngay lúc mở
    lên), độc lập listener; thấy listener bị trễ thì gắn lại. Theo dõi bằng `syncLog`:
    `lastPullAt`, `staleListenCount`, `lastStaleListenAt`.
  - Máy khác mở app khi chưa nhận tick hôm qua → trừ ❄️ theo dữ liệu cũ. Giờ chỉ dùng ❄️
    sau khi máy chủ xác nhận (`syncFresh`); ngày đã xong hết mà lỡ trừ thì tự hoàn lại.
  - Lần đẩy bị treo khi iOS cho app ngủ → `syncPushing` kẹt, không đẩy gì nữa tới khi mở
    lại app. Giờ huỷ + đẩy lại khi mở lên / sau 20s.
  - Service worker chặn cả kết nối Firestore; `clone()` muộn làm lưu cache thất bại.
  - Thư viện Firebase tải hỏng lúc mở app → cả phiên không đồng bộ. Giờ tự tải lại.
  - Nhiều tab: bản gốc mới + dữ liệu cũ → xoá nhầm tick trên mây. Giờ luôn đi theo cặp.
  - 2 máy mỗi máy tick 1 nửa → không được sao (`settleMergedDays`).
  - Bỏ `enablePersistence`; app tự tải lại khi có bản mới; tự sang ngày khi để mở qua đêm.

- **[25/11/2026] Fix đổi phiếu quà không trừ sao rồi trừ gấp đôi.** Bug thật: Múp
  11 sao đổi phiếu 10 sao, app vẫn hiện 11 sao; đổi lại lần nữa thì về 0 sao + 2
  phiếu. Nguyên nhân: Firestore bật cache offline, mỗi lần gắn lại listener (mở app
  từ nền, có mạng lại...) nó trả ngay bản trong cache. Bản này có thể cũ hơn lần đổi
  quà vì transaction ghi thẳng lên server, không cập nhật cache. Máy nhận bản cũ làm
  dữ liệu + bản gốc nên quay về 11 sao; lần đổi sau gộp với bản thật trên mây thành
  11 − 10 − 10, chặn ở 0. Đã tái hiện bằng `mergeAppData` ra đúng 0 sao / 2 phiếu.
  Fix: mỗi lần đẩy ghi `syncRev` tăng dần (trong transaction), listener bỏ qua bản
  có `syncRev` nhỏ hơn bản gốc. Dữ liệu Múp cần chỉnh tay: "↩️ Hoàn sao" 1 phiếu thừa
  (+10 → 10 sao) rồi thu hồi 9 sao → đúng 1 sao, 1 phiếu.

- **[22/10/2026] Fix ❄️ Đóng băng streak không tự dùng khi mở app.** Bug thật: Nhộng
  mua ❄️ tối 21/10, hôm sau quên to-do ngày 21 nhưng mở app vẫn mất streak (26
  ngày → 0). Nguyên nhân: `applyStreakFreezes()` chỉ được gọi trong `renderAll()`,
  còn lúc mở app (`DOMContentLoaded`) chỉ gọi `renderToday()`; đổi bé/chuyển trang
  qua `switchTab()` cũng không gọi. Trước đây không lộ vì bản đồng bộ cũ gọi
  `renderAll()` mỗi lần nhận dữ liệu; bản đồng bộ gộp chỉ render khi dữ liệu đổi.
  Fix: `DOMContentLoaded` gọi `renderAll()`, `switchTab()` gọi `applyStreakFreezes()`,
  thêm `renderAll()` khi app mở lại từ nền (qua đêm sang ngày mới). Đã verify bằng
  dữ liệu thật của Nhộng (streak giữ 26 ngày). **User đã xác nhận trên máy thật:
  mở lại app, streak Nhộng về 26 ngày (22/10).**

- **[04/10/2026] Cô lập máy chạy code cũ khỏi dữ liệu đồng bộ** (field `json2`/
  `updatedAt2`). Bug thật: Múp tick 6/8 việc lúc ~19h, tối mở Mac Chrome thấy mất
  hết + mất vài tick hôm qua. Log `syncLog` cho thấy 3 máy đã lên bản mới (iPhone,
  Mac Chrome, 1 máy UA "Mac Safari" — có thể là iPad vì iPad báo UA Macintosh),
  không lỗi → nhiều khả năng 1 máy chưa tắt app từ hôm trước (vẫn chạy code cũ
  trong bộ nhớ, không gửi syncLog) ghi đè nguyên khối lên `json`, các máy bản mới
  coi là thay đổi hợp lệ nên nhận theo. Fix: bản mới chỉ đọc/ghi `json2` (đọc
  `json` khi `json2` chưa có), máy code cũ ghi gì cũng không ảnh hưởng; khi được
  mở lại lên bản mới thì dữ liệu riêng của nó gộp hợp vào. `send-reminders.js`
  đọc `json2 || json`. Thêm `touch`/`screen` vào syncLog để phân biệt iPad/Mac;
  đồng bộ appData giữa nhiều tab cùng trình duyệt (sự kiện `storage`). User hỏi có
  phải do theme mới không → KHÔNG (commit theme chỉ đổi CSS/màu/font).

- **[03/10/2026] Fix đồng bộ nhiều máy: gộp thay đổi thay vì ghi đè** (`a07a203`).
  Bug thật: iPad + điện thoại cùng mở 1 bé, mỗi máy tick việc khác nhau → 2 máy
  lệch hẳn, mất tick/mất việc mới thêm (Thứ 5 mất checklist, việc "Ăn tối xong
  trước 19h30" biến mất). Đã kiểm tra trực tiếp Firestore: Firebase bình thường
  (không hết quota, doc ~31KB), bản trên mây là của điện thoại, việc tick trên
  iPad bị ghi đè. Nguyên nhân: đồng bộ nguyên khối "ghi sau thắng" + listener
  iPad có thể "đứng" sau khi nằm nền lâu (chưa chứng minh 100%, không có log iPad).
  Cách fix: mỗi máy lưu "bản gốc" (`kidChecklistSyncBase_v1`), đẩy lên bằng
  transaction + gộp 3 chiều (`mergeAppData`/`merge3`), sao & ❄️ tính lại theo
  `starHistory`/`frozenDays` để không cộng/trừ 2 lần, gắn lại listener khi mở app
  từ nền/online, tự thử lại khi lỗi. Fix trước đó (`3b9c482`, cờ PENDING_PUSH)
  sai hướng, đã bỏ hoàn toàn.

- **[30/09/2026] Giao diện mới phong cách trẻ em** (`a1dd98a`): nền kem hoạ tiết
  pastel chấm bi, font Nunito (Google Fonts, có tiếng Việt), thẻ việc màu pastel
  xoay vòng theo `nth-child(5n+…)` + bóng 3D bấm lún, ô tick hiệu ứng nảy, thanh
  tiến độ sọc kẹo, tabbar nổi bo tròn, nút 3D. Biến CSS mới: `--shadow`, `--line`,
  `--pink-dark`, `--green-dark`, `--blue`, `--purple`.
- **[30/09/2026] Nút chuyển giao diện Sáng / Tối / Theo máy** (`01c4f2c`) ở Cài đặt →
  🎨 Giao diện. Mặc định Sáng. Lưu riêng từng máy ở localStorage `kidChecklistTheme`
  (không nằm trong `appData`, không sync Firebase). Script nhỏ trong `<head>` áp theme
  trước khi vẽ trang (tránh nháy); logic đầy đủ `applyTheme()/setThemePref()` trong
  `app.js`, chế độ "Theo máy" nghe `matchMedia` change. Giao diện tối mới viết lại
  dưới `[data-theme="dark"]` (kiểu bầu trời đêm), bỏ hẳn `@media (prefers-color-scheme)`.
- **[30/09/2026] Bộ chọn biểu tượng dạng nút + bảng chọn theo chủ đề** (`01c4f2c`,
  `e6c852d`): form chỉ còn 1 nút "Đổi biểu tượng ›", bấm mở `#emojiPickerModal` (dùng
  chung) có tab chủ đề. Kho icon gom về `EMOJI_CATALOG` + `EMOJI_SETS` ở đầu `app.js`;
  `renderEmojiPicker(containerId, setKey, selected, hiddenInputId, onPick)`.
  Việc/To-do chỉ còn 3 tab: **Học tập → Việc nhà → Khác** (bỏ Vệ sinh, Ăn uống, Nề
  nếp theo yêu cầu — bé 8-11 tuổi). Icon 🎒 tự tick bài tập vẫn hoạt động qua `onPick`.
- **[30/09/2026] Bỏ nhắc đưa/đón lịch học thêm qua notification** (`efe76bc`):
  `send-reminders.js` khôi phục về bản trước `43d2042`. Phần cấu hình + hiển thị
  lịch học thêm trong app giữ nguyên.
- **[03/09 → 30/09/2026] Ghi bù các commit chưa log** (chi tiết xem git log):
  - `43d2042` Lịch học thêm: cấu hình ở Cài đặt, tab "Bài tập" đổi thành "🗓️ Lịch
    học" (tổng hợp tuần + bài tập), widget hôm nay/ngày mai ở trang Hôm nay.
  - `761380a` Phiên PIN Bố/Mẹ 180s — khỏi nhập lại PIN khi sửa liên tiếp.
  - `73f4968` Bố/Mẹ sửa lại checklist/to-do ngày cũ khi bé quên tick (cần PIN).
  - `4089b84` Vật phẩm ❄️ Đóng băng streak (đổi sao, tự dùng khi lỡ quên to-do 1
    ngày); `29c8f78`/`fb4da77` gọn badge 🔥/❄️ cùng 1 dòng.
  - `d751fc4` "Phiếu đã dùng" mặc định chỉ hiện 30 ngày; `6d2b694` card gập/mở ở
    Cài đặt; `a71d8f8` nút lùi/tiến tháng ở lịch to-do.
  - `9351393` Fix mất phiếu quà do race-condition khi sync nhiều máy; `9a02456` fix
    badge tab Bài tập đếm dư; `7646aaa` fix chỉ gửi được 1/3 noti/ngày.


- **[30/08/2026]** Tính năng mới **"🌴 Ngày nghỉ"**: Bố/Mẹ đánh dấu 1 ngày là
  ngày nghỉ (cần mã PIN) qua modal lịch tháng ở Cài đặt — xác nhận PIN 1 LẦN
  để mở, sau đó bấm trực tiếp từng ngày để đánh dấu/bỏ đánh dấu (không cần
  nhập lại PIN mỗi ngày, tiện đánh dấu cả cụm ngày liền như tuần nghỉ Tết).
  Ngày được đánh dấu: checklist/to-do không tick được, không cộng/trừ sao
  (nếu lỡ đã tick xong & có sao trước đó thì tự thu hồi ngay lúc đánh dấu),
  streak to-do giữ nguyên không tăng không giảm (tái dùng cơ chế `null` sẵn
  có của `isTodoDayComplete()` cho "ngày không có to-do nào" — không phát
  sinh field mới). Trải qua vài vòng chỉnh theo phản hồi user ngay trong
  phiên: bản đầu liệt kê ngày nghỉ dạng list từng dòng ở Cài đặt → đổi hẳn
  sang lịch tháng (`dayOffCalModal`) vì list sẽ phình rất dài theo thời gian;
  câu thông báo "Hôm nay là ngày nghỉ" ban đầu cố định 1 câu + dùng icon 🌴
  lặp lại tới 3 chỗ cùng lúc trên 1 màn hình (badge tab, cạnh label, icon
  giữa trang) → đổi thành 8 câu động viên/trang (`DAYOFF_TASK_MESSAGES`,
  `DAYOFF_TODO_MESSAGES`), mỗi câu có icon riêng phù hợp nội dung, gọi đúng
  tên thật của bé qua placeholder `{name}`, và chọn CỐ ĐỊNH theo
  hash(ngày) (`pickDayOffMessage()`) thay vì random thật mỗi lần render —
  để cùng 1 ngày luôn ra đúng 1 câu, tránh đổi câu liên tục trong ngày làm
  cạn kho câu nhanh; chỉ còn giữ 🌴 duy nhất ở badge trạng thái tabbar. Card
  Cài đặt cuối cùng rút gọn chỉ còn tiêu đề "🌴 Ngày nghỉ" + nút mở lịch (bỏ
  hẳn dòng tóm tắt/giải thích dài theo yêu cầu user, vì số ngày đánh dấu sẽ
  ngày càng nhiều và không cần thống kê ở đây). Đã verify đầy đủ từng vòng
  chỉnh sửa bằng browser test thật.
- **[30/08/2026]** Fix bug gợi ý mốc huy hiệu to-do sai sau khi streak đứt
  (user báo: đạt streak 7 ngày, hôm qua bỏ lỡ, streak về 0 nhưng hint vẫn
  hiện "còn 14 ngày nữa đạt mốc 14 ngày" thay vì quay về mốc thấp nhất 3
  ngày). Nguyên nhân: `renderTodoBadges()` tìm "mốc kế tiếp" theo
  `p.todoBadges` (huy hiệu đã mở khoá VĨNH VIỄN, đúng ý cho phần hiển thị
  chip huy hiệu) thay vì theo streak hiện tại. Sửa: tìm mốc kế tiếp theo
  `streak < b.days` thay vì `!earned.includes(b.days)` — chỉ đổi câu hint
  động viên, chip huy hiệu đã mở khoá vẫn hiển thị unlocked vĩnh viễn như cũ.
  Verify bằng test nhiều mức streak (0/8/13/14/100).
- **[29/08/2026]** Fix bug sao không tự thu hồi khi Bố/Mẹ sửa lại lịch việc
  sau khi bé "lách" (bé tự sửa lịch 1 việc để bớt số việc hôm nay, tick hết
  được cộng sao; Bố/Mẹ sửa lại lịch như cũ nhưng sao sai vẫn còn nguyên vì
  trước đây chỉ `toggleTask()` mới đối chiếu lại "đã xong hết chưa"). Tách
  logic đối chiếu sao thành `reconcileTodayStar()`, gọi lại ở cả
  `saveTaskModal()` và `deleteTask()`. Thêm `notifyStarRevoked()` báo Bố/Mẹ
  biết lý do sao tự giảm. Verify bằng browser test đúng kịch bản báo cáo.
- **[29/08/2026]** Nối theo fix trên: gọi `reconcileTodayStar()` ngay lúc mở
  app / chuyển hồ sơ bé (không chỉ chờ thao tác mới) để tự sửa dữ liệu sai
  tồn đọng từ trước khi có fix trên. Kèm theo 1 bug crash phát hiện lúc test:
  gọi `saveAppData()` quá sớm (đầu file, trước khi hằng số ở cuối file kịp
  khai báo) làm crash toàn bộ app (không render được gì) — sửa bằng ghi
  thẳng `localStorage.setItem()` ở điểm đó thay vì gọi `saveAppData()`.
- **[29/08/2026]** Bỏ lịch cron nội bộ GitHub Actions (`on.schedule`) — cron
  nhiều lần bị GitHub bỏ qua hàng chục tiếng liền dù workflow ở trạng thái
  active, không đáng tin cậy. Chuyển sang **cron-job.org** gọi trực tiếp API
  `workflow_dispatch` theo đúng giờ thật; script vẫn tự chọn thời điểm ngẫu
  nhiên trong khung để gửi (giữ nguyên trải nghiệm "bất ngờ" như cũ, chỉ đổi
  nguồn trigger).
- **[28/08/2026]** Fix dòng thừa **"from Checklist"** vẫn còn lặp trong
  notification sau bản fix trước (user xác nhận đã nhận được thông báo, tức
  pipeline gửi hoạt động bình thường — vấn đề là nội dung bị lặp: title tự
  đặt "Checklist Của Con" + dòng Chrome tự chèn "from Checklist" theo
  `short_name` trong `manifest.json`). Sửa: bỏ title tự đặt (về `title:''`
  như cũ, không bỏ hẳn field để tránh lỗi hiện "undefined"), đổi
  `short_name` thành "Checklist Của Con" để dòng Chrome tự chèn đọc đúng
  nghĩa thay vì lặp. Giảm tần suất cron từ `*/15` xuống 2 lần/khung (phút
  :05 và :35, lệch khỏi đúng đầu giờ) theo khuyến cáo GitHub để giảm rủi ro
  rớt lịch.
- **[28/08/2026]** Fix bug to-do mới thêm bị tính ngược về quá khứ làm giảm
  sai chuỗi ngày (user báo: streak đang 6, thêm to-do mới hôm nay thì tụt
  xuống 3). Nguyên nhân: `todosForDate()` áp dụng to-do mới cho MỌI ngày
  khớp lịch tuần, kể cả các ngày quá khứ trước khi việc đó được tạo — những
  ngày cũ chưa có log cho việc mới bị coi là "chưa xong hết", làm giảm sai
  streak đã đạt được. Sửa: thêm `createdAt` khi tạo to-do mới,
  `todosForDate()` bỏ qua to-do cho các ngày trước `createdAt`. To-do cũ
  (tạo trước bản fix, không có `createdAt`) không bị ảnh hưởng.
- **[27/08/2026]** Fix bug thật của "Đã hoàn thành" trong Thống kê tháng
  (user báo: điện thoại có 3 bài đã làm nhưng hiển thị 1) — nguyên nhân: đếm
  theo THÁNG CỦA HẠN NỘP thay vì tháng bé thực sự tick xong. Test đúng thời
  điểm (27/08, gần cuối tháng) lộ rõ: bài hạn nộp rơi sang tháng 9 (VD hạn
  01-02/09) dù đã tick xong trong tháng 8 vẫn bị loại khỏi thống kê tháng 8.
  Sửa: đếm theo tháng của `doneAt` (thời điểm tick xong) thay vì tháng của
  `dueDate`, fallback về `dueDate` nếu thiếu `doneAt` (dữ liệu cũ). "Quá hạn"
  giữ nguyên đếm theo hạn nộp (không đổi — bài quá hạn tồn tại trong dữ liệu
  chắc chắn thuộc tháng hiện tại do đã bị purge theo tháng). Đã verify bằng
  browser test đúng kịch bản bug (3 bài đã làm, 2 bài hạn sang tháng sau) →
  ra đúng 3, và test riêng phần "quá hạn" không bị ảnh hưởng.
- **[27/08/2026]** Crop icon lần 2 — user test trên điện thoại thật báo vẫn
  còn dính viền trắng mỏng ở trái/phải/trên (đáy đã ổn từ lần crop trước).
  Nguyên nhân: lần crop đầu có bước "làm vuông" khung bằng cách đệm thêm ~8px
  mỗi bên trái/phải cho khớp tỷ lệ 1:1 (ảnh gốc rộng 1145 x cao 1161, không
  vuông sẵn) — vô tình để lại đúng phần viền trắng đó. Sửa: bỏ hẳn bước đệm,
  cắt khít đúng theo bounding box nội dung thật ở trái/phải (X=54, W=1145,
  mép phải trùng khít mép nội dung), và cắt sâu thêm 16px ở trên (Y=59 thay
  vì 43) — trong khi đáy giữ nguyên mép cũ (không đụng, vì user báo đã ổn).
  Đã xem lại bản 192px và 512px: hết viền trắng thừa 3 cạnh, lá trên cùng
  chưa bị cắt vào hình (vẫn còn margin phía trên tip lá).
- **[27/08/2026]** Đổi hẳn icon app (`icons/icon-192.png`, `icons/icon-512.png`,
  `icons/apple-touch-icon.png`) sang thiết kế mới do **user tự tạo** (không
  phải AI của Claude vẽ — sau vài vòng thử vẽ icon "cây" bằng SVG tay không ra
  hình đẹp, đã thống nhất để user tự làm bằng công cụ khác rồi gửi file).
  Icon mới: cây cách điệu với 2 nhánh tạo hình dáng người lớn ôm trẻ nhỏ (âm
  bản/negative space), lá trắng-vàng-hồng, nền gradient cam-hồng — thể hiện
  đúng tinh thần "đồng hành cùng con" thay vì chỉ "checklist công cụ". User
  copy file gốc `icons/icon-kid-app.png` (1254×1254) vào thư mục `icons/`.
  File gốc có viền trắng thừa quanh hình (~45-55px mỗi cạnh trên tổng
  1254px) — dò bounding box vùng nội dung thật bằng 1 helper C# nhúng qua
  `Add-Type` (quét pixel non-white nhanh hơn nhiều so với loop PowerShell
  thuần), crop vuông theo đúng vùng đó rồi mới resize ra 3 kích thước cần
  bằng .NET `System.Drawing` (`HighQualityBicubic`) — máy không có
  Pillow/ImageMagick cài sẵn nên phải tự viết bằng .NET có sẵn trên Windows.
  Đổi `purpose` trong `manifest.json` từ `"any maskable"` → `"any"` vì ảnh đã
  tự bo góc riêng, không phù hợp để hệ điều hành cắt viền thêm lần nữa
  (maskable icon cần nội dung tràn viền, không có padding sẵn). Xoá
  `icons/icon.svg` (nguồn thiết kế icon CŨ, không dùng nữa, không ai tham
  chiếu tới). Đã verify: fetch cả 3 file trả 200, `manifest.json` parse hợp
  lệ, xem lại bản 192px sau khi crop — hình chiếm trọn khung, không còn viền
  trắng thừa xung quanh.
- **[26/08/2026]** Fix push notification hiện thêm dòng thừa **"Checklist /
  from Checklist"** trên điện thoại thật (user báo cáo, kèm ảnh chụp thực
  tế). Nguyên nhân: `notification.title` gửi lên đang để chuỗi rỗng `''`
  (quyết định trước đó — xem "Quyết định kỹ thuật" cũ) khiến Android/Chrome
  coi là thông báo web "ẩn danh", tự chèn tên app lấy từ `short_name` trong
  `manifest.json` ("Checklist") kèm dòng "from Checklist" để chống giả mạo —
  không tắt được bằng cách nào khác ngoài cấp title thật. Đổi
  `title: ''` → `title: 'Checklist Của Con'` (đúng field `name` trong
  manifest) trong `send-reminders.js`. **Chưa verify được trên thiết bị thật**
  (không có Node/Firebase credentials ở máy làm việc) — cũng chưa chắc chắn
  100% dòng phụ này biến mất hoàn toàn hay chỉ đổi nội dung (Android có thể
  vẫn gắn 1 dòng tên app rất nhỏ cho MỌI thông báo web, không phân biệt có
  title hay không — đó là hành vi chuẩn OS, không sửa được). Cần user xác
  nhận lại sau khi nhận thông báo thật lần tới.
- **[26/08/2026]** 3 chỉnh sửa nhỏ cho tab Bài tập theo phản hồi user:
  (1) bỏ icon 📊 khỏi tiêu đề "Thống kê tháng này" (chỉ còn text, đỡ rối mắt);
  (2) badge trên icon tab đổi sang dạng `X/Y` (đã xong/tổng số bài) giống
  tab Hôm nay/To-do, thay vì chỉ hiện số bài chưa làm như trước;
  (3) **fix bug**: badge tab không tự cập nhật khi tick/sửa/xoá bài tập ngay
  tại trang Bài tập (phải chuyển tab qua lại mới thấy đúng số) — do
  `updateTabBadges()` trước đó chỉ được gọi từ `renderToday()`, chưa gọi từ
  `renderHomeworkPage()`. Đã thêm gọi trực tiếp trong `renderHomeworkPage()`
  để mọi đường re-render (tick/thêm/sửa/xoá/chuyển tab) đều tự đồng bộ badge.
  User báo thêm "Đã hoàn thành/Quá hạn đang tính sai — đếm số ngày thay vì số
  bài" nhưng **đã test kỹ bằng browser với dữ liệu mô phỏng thực tế (bài quá
  hạn 1/5 ngày, đã/chưa làm, tương lai...) và không tái hiện được** — code
  vốn đã đếm đúng `.length` (số lượng), không có phép tính ngày nào ở 2 ô
  thống kê này. Nghi ngờ user đang thấy bug badge ở mục (3) rồi hiểu nhầm
  thành lỗi thống kê, hoặc điện thoại đang kẹt bản cache cũ (service worker) —
  đã báo lại user xác nhận sau khi cập nhật bản mới, xem "Việc tồn đọng".
- **[26/08/2026]** Card **"⚠️ Quá hạn"** + **thống kê tháng này** trong tab
  Bài tập. Đổi mốc dọn dữ liệu từ **theo NGÀY → theo THÁNG** (đây là thay đổi
  ngược lại 1 phần quyết định trước đó — xem "Quyết định kỹ thuật"): bài quá
  hạn (chưa tick xong) giờ KHÔNG bị xoá ngay hôm sau nữa, mà giữ lại tới hết
  tháng để hiện ở card riêng (vẫn tick/sửa/xoá được bình thường) + tính vào
  thống kê "✅ Đã hoàn thành" / "⚠️ Quá hạn" trong tháng (`monthKeyOf()`, dùng
  chung layout `.history-summary` có sẵn từ trang Lịch sử). Bài đã tick xong
  dù quá hạn vẫn được giữ tới hết tháng (chỉ để tính thống kê, không hiện
  ở đâu cả — tự động biến mất khỏi mọi danh sách hiển thị). Sang tháng mới,
  toàn bộ bài tháng cũ (đã làm hay chưa) mới thật sự bị dọn — vẫn giữ tinh
  thần "không track dữ liệu vô thời hạn", chỉ nới từ 1 ngày lên 1 tháng.
  Push notification (`send-reminders.js`) **không đổi gì** — vẫn chỉ báo bài
  còn 0-2 ngày tới hạn, không nhắc bài đã quá hạn (giữ nguyên theo yêu cầu
  trước đó). Đã verify đầy đủ bằng browser test thật: bài tháng trước bị dọn
  đúng lúc reload, bài quá hạn (cả đã/chưa làm) được giữ lại đúng, card + số
  liệu thống kê cập nhật đúng khi tick/bỏ tick.
- **[26/08/2026]** Đổi danh sách môn học (`SUBJECT_CHOICES` trong `app.js`, +
  `SUBJECT_MAP` trong `send-reminders.js` — 2 nơi phải giữ đồng bộ, xem
  comment tại chỗ khai báo): bỏ **Đạo đức**, **Thể dục** (ít dùng theo user);
  thêm **Vật lý ⚛️**, **Hoá học 🧪**, **Sinh học 🧬**, **Học thêm 🏫**. Bài
  tập cũ đã lưu với key môn đã bỏ tự fallback về "Khác 📚" (cơ chế fallback
  có sẵn từ trước, không cần migrate thêm). Đã verify modal hiển thị đúng 12
  môn mới bằng browser test thật.
- **[26/08/2026]** Liên kết checklist chính ↔ Bài tập về nhà: chọn icon
  **🎒 (`HOMEWORK_LINK_EMOJI`)** cho 1 việc bất kỳ trong checklist chính (VD
  "Ghi BTVN", "Điền bài tập"... — tên gì cũng được) sẽ khiến việc đó tự động
  được tick khi bé **thêm mới** (không tính sửa) 1 bài tập ở tab Bài tập
  (`autoTickHomeworkLinkedTasks()`), tính sao bình thường nếu đó là việc cuối
  cùng còn thiếu trong ngày. Chỉ tick thêm, không tự bỏ tick lại nếu bé xoá
  bớt bài đã ghi (giữ tinh thần tự giác). **Bản đầu dùng 1 ô tick riêng
  trong modal Thêm/Sửa việc** (`task.linkHomeworkLog`) — user cho rằng thêm
  hẳn 1 dòng UI cho tính năng ít người cần là bất hợp lý, nên đổi sang dùng
  thẳng icon 🎒 (đã có sẵn trong bộ chọn) làm "công tắc": chọn icon đó mới
  hiện dòng giải thích (`.modal-hint` ẩn/hiện theo icon đang chọn), không
  thêm field/UI mới nào cho các việc khác. Mục đích: khích lệ bé DÙNG APP để
  note bài (không phải thưởng cho việc LÀM bài tập — user nhấn mạnh làm bài
  là nghĩa vụ, không nên gắn sao). Bấm CHỌN icon 🎒 (không phải chỉ mở modal
  sửa 1 việc đã sẵn icon này) còn tự điền tên việc chuẩn `"Ghi danh sách bài
  tập về nhà"` (`HOMEWORK_LINK_TASK_TITLE`) cho đồng bộ giữa các gia đình —
  chỉ điền lúc chủ động bấm chọn, không đụng tên đã đặt khi chỉ mở xem/sửa.
  Đã verify đầy đủ bằng browser test thật cả 2 bản thiết kế + bản điền tên tự
  động: hint ẩn/hiện đúng theo icon, tên tự điền đúng lúc bấm chọn và KHÔNG bị
  ghi đè khi chỉ mở sửa, tick đúng lúc, tính sao đúng lúc (chỉ khi là việc
  cuối), sửa bài tập không kích hoạt, badge tab Hôm nay cập nhật ngay dù đang
  đứng ở tab khác.
- **[26/08/2026]** Xác nhận lại: việc bỏ khung "🎯 Còn X sao nữa để nhận..."
  ở trang Hôm nay và đổi icon 📚→🎒 (nhắc ở mục "Việc tồn đọng" trước đây) —
  **đều là chủ đích của user**, có yêu cầu tường minh trong phiên làm việc
  này ("bỏ luôn card...", "icon quyển sách... nhàm mắt"). Không cần khôi phục.
- **[26/08/2026]** Tách **"🎒 Bài tập về nhà"** ra tab riêng trên tabbar
  (trước đó là 1 card trong trang Hôm nay) — tận dụng đúng chỗ trống tabbar
  vừa gộp Lịch sử vào Thống kê để lại (vẫn 6 nút). Đặt ngay sau tab "Hôm nay".
  Trang mới có topbar riêng (ngày + badge tổng quan dạng pill màu tím "X bài
  chưa làm" / "Đã xong hết! 🎉", tự ẩn khi danh sách rỗng), cộng thêm số đếm
  bài chưa làm trên icon tab (giống cách tab Phiếu quà đang đếm phiếu chưa
  dùng). Đổi tên hàm `renderHomeworkCard()` → `renderHomeworkPage()` cho đúng
  quy ước đặt tên (`renderTodoPage`, `renderStats`...). Logic CRUD/tự xoá qua
  ngày mới giữ nguyên 100%, phần nhắc push notification cho bài tập **không
  đổi gì** (theo yêu cầu user). Đã verify bằng browser test thật: render
  trang, đếm badge, chuyển trạng thái xong/chưa xong.
- **[26/08/2026]** Gộp tab **Lịch sử** vào tab **Thống kê**: bỏ hẳn khỏi
  tabbar dưới (giảm 6 tab còn 5), chuyển trang Lịch sử thành trang phụ —
  tái dùng đúng pattern điều hướng "trang phụ có nút ← quay lại" mà trang
  Quản lý dữ liệu đã dùng (không phát sinh cơ chế mới). Lý do: tab Lịch sử ít
  dùng, ý nghĩa gần trùng Thống kê. **Cách mở đã đổi 2 lần trong cùng ngày:**
  bản đầu dùng 1 nút 📜 riêng ở đầu trang Thống kê → sau đó user yêu cầu gộp
  luôn vào nút sao ⭐ sẵn có (không tách 2 nút) — bản cuối cùng: bấm thẳng vào
  `#statsStars` (đã có sẵn style `.stars-badge` dạng nút bấm) để mở, không
  còn nút 📜 riêng nữa. Đã verify cả 2 bản bằng browser test thật.
- **[26/08/2026]** Kèm theo commit ở trên: 1 phần sửa dở **có sẵn trong
  working tree từ đầu phiên** (không phải do phiên này tạo ra, nghi là của 1
  phiên Claude Code khác chạy song song/máy khác, chưa commit) — bỏ khung
  "🎯 Còn X sao nữa để nhận..." ở trang Hôm nay, đổi emoji card bài tập về
  nhà 📚→🎒. Đã hỏi user xác nhận nhưng chưa nhận được câu trả lời rõ ràng
  trước khi user chạy `/init-context` tiếp — **commit chung theo yêu cầu
  auto-push đã thiết lập**, xem "Việc tồn đọng" bên dưới để theo dõi lại.
- **[26/08/2026]** Tính năng mới **"📚 Bài tập về nhà"**: card ngay trên trang
  Hôm nay (không tách tab riêng), mỗi bài gồm môn học (chọn từ 10 môn dạng
  chip), nội dung, hạn nộp (custom date-picker, chỉ chọn được từ hôm nay trở
  đi), ghi chú, trạng thái chưa làm/đã xong. CRUD đầy đủ (`app.js`:
  `openHomeworkModal`/`saveHomeworkModal`/`toggleHomeworkDone`/
  `deleteHomeworkItem`). **Tự động xoá khỏi hệ thống khi sang ngày mới** (dù
  đã làm hay chưa) — không track lịch sử nhiều ngày, xem "Quyết định kỹ thuật"
  bên dưới. Đã verify CRUD + cơ chế tự xoá bằng browser test thật (seed data
  hạn "hôm qua" → reload → tự biến mất).
- **[26/08/2026]** Xoá hẳn `_notify_update/send-reminders.js` (bản sao trùng
  của `.github/scripts/send-reminders.js`, không được workflow nào dùng tới,
  không rõ mục đích) — sau khi thêm logic nhắc bài tập vào bản chính, 2 file
  lệch nhau 112 dòng, dễ gây nhầm lẫn nếu ai đó sửa nhầm file. User xác nhận
  xoá.
- **[26/08/2026]** Push notification cho bài tập về nhà (`send-reminders.js`):
  báo bài **chưa làm xong**, còn 2 ngày/1 ngày/đúng hôm nay là hạn nộp. Ngày
  thường chỉ báo khung tối (19h-20h); T7/CN báo được ở bất kỳ khung nào trong
  3 khung sẵn có, tối đa 1 lần/ngày. Gộp chung vào 1 push với nhắc checklist
  (nếu cùng lúc có cả 2) thay vì gửi 2 thông báo riêng. Tái dùng nguyên hạ
  tầng cron 3 khung giờ đã có, không cần thêm workflow/cron mới.
- **[26/08/2026]** Fix bug huy hiệu to-do (🌱 3 ngày...) mở khoá SAI/sớm hơn
  thực tế: `calcTodoStreak()` trước đây tính lại "ngày X đã xong hết to-do
  chưa" từ danh sách to-do **hiện tại** mỗi lần gọi, nên sửa/xoá 1 to-do sẽ
  làm các ngày cũ bị tính lại hồi tố sai. Đã thêm `todoCompleteDays` để chốt
  cứng kết quả từng ngày ngay khi có tương tác (giống cách `starDays` chốt
  cho checklist chính) — verify bằng test thật trong browser (xem "Quyết định
  kỹ thuật" bên dưới).
- **[26/08/2026]** Thêm khung thông báo thứ 3: **sáng thứ 7/CN 10h-11h giờ
  VN** (`weekend_morning`), bên cạnh chiều/tối đã có — cron riêng chỉ chạy 2
  ngày cuối tuần (`.github/workflows/send-reminders.yml`), bỏ qua nếu bé đã
  xong hết trước 10h (giống buổi chiều, tránh khen 3 lần/ngày).
- **[26/08/2026]** Tối ưu nội dung thông báo đẩy (`send-reminders.js`): bỏ
  hẳn tiêu đề thông báo, rút gọn câu chữ (bỏ "hôm nay" thừa, bỏ lặp tên bé),
  và khi nhiều bé cùng chưa xong thì gộp chung 1 dòng nhắc thay vì mỗi bé 1
  dòng riêng (chỉ nói "làm nốt nhé!" một lần ở cuối).
- Checklist hàng ngày theo lịch (lặp lại theo thứ trong tuần, hoặc "1 lần" theo
  ngày cụ thể) + hệ thống sao thưởng khi hoàn thành hết việc trong ngày.
- Mốc thưởng theo số sao → đổi thành phiếu quà, quản lý ở tab riêng (dùng/hoàn
  sao huỷ phiếu).
- Multi-profile: nhiều bé dùng chung 1 app, chọn hồ sơ ở màn hình picker.
- To-do không bắt buộc (không tính sao) — có chuỗi ngày (streak) liên tục +
  huy hiệu mở khoá theo mốc (3/7/14/30/60/100 ngày), lịch theo dõi dạng lưới
  theo tháng.
- Quản lý sao (Bố/Mẹ): tặng/thu hồi sao có lý do, bảo vệ bằng mã PIN; lịch sử
  đầy đủ mọi thay đổi sao (tự hoàn thành / được tặng / bị thu hồi / đổi
  thưởng).
- Đồng bộ dữ liệu nhiều thiết bị qua Firebase Firestore bằng "mã gia đình"
  (family sync code), kèm auto backup lên mây hàng tuần + khôi phục thủ công.
- Push notification (FCM) nhắc nhở buổi chiều/tối nếu bé chưa xong checklist,
  gửi bởi cron job GitHub Actions (`.github/workflows/send-reminders.yml`).
- Export/Import dữ liệu ra file JSON (sao lưu thủ công).
- Service worker: cache offline + chiến lược network-first cho core file để
  tránh app bị kẹt ở bản code cũ trên Safari/iOS.
- **[26/08/2026]** Thay `<input type="date">` native bằng custom date-picker
  dạng lưới (lịch tháng, điều hướng qua lại) cho 2 chỗ chọn ngày "1 lần" (việc
  + to-do) — disable hẳn được ngày quá khứ (không bấm chọn được), khắc phục
  triệt để bug iOS Safari không tự khoá ngày quá khứ trên wheel picker.

## Đang làm dở

_(30/09/2026: không có việc dở dang — mọi thay đổi phiên này đã push, verify
bằng browser pane giả lập iPhone; chờ user test trên điện thoại thật)_

## Quyết định kỹ thuật quan trọng

- **[03/10/2026] Bé đang chọn (`activeProfileId`) là lựa chọn RIÊNG từng máy,
  không đồng bộ.** User đã xác nhận giữ kiểu mới. Trước đây đổi bé trên điện thoại
  thì iPad đổi theo (tác dụng phụ của đồng bộ nguyên khối) → bé dùng iPad dễ bị
  nhảy hồ sơ, tick nhầm. Field vẫn nằm trong `appData` nhưng bị bỏ qua khi so
  sánh/gộp (`syncComparable`, `applySyncedData`).

- **[30/09/2026] Giữ GitHub Pages, không chuyển Firebase Hosting/Vercel.** Lý do:
  app tĩnh, Pages đủ dùng; đổi domain sẽ mất `localStorage` trên máy chưa bật sync,
  phải cài lại icon Home Screen và đăng ký lại FCM token. Nếu sau này muốn đồng bộ
  với các app khác, Firebase Hosting là lựa chọn hợp nhất (đã dùng Firestore/FCM).
- **[30/09/2026] Theme lưu per-device, mặc định Sáng, không theo Dark Mode hệ thống.**
  Lý do: app bị tối trên máy user chỉ vì iPhone bật Dark Mode; máy bé và máy Bố/Mẹ có
  thể muốn khác nhau nên không đưa vào `appData`/sync.
- **[30/09/2026] Không làm nhắc lịch học thêm qua cron.** Lý do: widget ở trang Hôm
  nay đã đủ theo dõi; cron-job.org chỉ gọi theo vài khung giờ nên nhắc đưa/đón không
  chính xác được nếu không tăng tần suất gọi.

- **[30/08/2026] Câu động viên ngày nghỉ chọn theo hash(ngày), không phải
  Math.random() thật mỗi lần render.** Lý do: `renderToday()`/
  `renderTodoPage()` được gọi lại rất nhiều lần trong 1 ngày (mở app, chuyển
  tab qua lại...) — nếu random thật mỗi lần, 1 ngày nghỉ mà bé mở app nhiều
  lần sẽ thấy câu đổi liên tục, "cạn" kho 8 câu rất nhanh và mất cảm giác
  đặc biệt. Hash theo `dateKey` (+ hậu tố `:task`/`:todo` để 2 trang không
  bị trùng câu cùng ngày) đảm bảo CÙNG 1 ngày luôn ra CÙNG 1 câu, chỉ đổi
  khi sang ngày nghỉ khác.
- **[30/08/2026] Modal quản lý ngày nghỉ chỉ xác nhận PIN 1 LẦN lúc mở, không
  hỏi lại cho từng ngày bấm chọn.** Lý do: đánh dấu ngày nghỉ thường theo
  cụm (VD cả tuần nghỉ Tết) — bắt nhập PIN mỗi lần bấm 1 ô ngày sẽ rất phiền.
  Đổi lại nếu sau này phát sinh nhu cầu bảo mật chặt hơn cho từng thao tác.
- **[26/08/2026] Bài tập về nhà KHÔNG track nhiều ngày — tự xoá khi sang ngày
  mới.** ⚠️ **Đã bị NỚI RỘNG thành "theo tháng" ở bản cập nhật sau cùng ngày**
  (xem entry "⚠️ Quá hạn + thống kê tháng" ở mục "Đã hoàn thành") vì user cần
  hiện bài quá hạn + thống kê tháng, cả 2 đều cần giữ dữ liệu qua nhiều ngày.
  Filter đổi từ `dueDate >= todayKey()` sang `monthKeyOf(dueDate) >=
  monthKeyOf(todayKey())`. Giữ lại đoạn dưới đây để biết lý do ban đầu (mỗi
  bài chỉ liên quan 1 khoảng thời gian ngắn, không cần lịch sử/streak như
  to-do) — lý do đó vẫn đúng tinh thần, chỉ đổi đơn vị thời gian áp dụng.
  ~~Implement bằng filter `dueDate >= todayKey()` ở 2 lớp: `normalizeAppData()`
  (dọn lúc app khởi động — trường hợp chính) + phòng hờ trong
  `renderHomeworkCard()` (trường hợp app mở xuyên nửa đêm không tải lại
  trang).~~ Do đó hạn nộp cũng bị giới hạn chỉ chọn được từ hôm nay trở đi
  (giống pattern task/todo "1 lần"), để tránh vừa thêm bài hạn quá khứ đã bị
  tự xoá ngay — **điểm này KHÔNG đổi**, vẫn giữ nguyên dù mốc dọn đã nới ra.
- **[26/08/2026] Nhắc bài tập tái dùng 3 khung cron sẵn có, không thêm cron
  mới.** Lý do: đơn giản hoá — thay vì thêm 1 lịch cron riêng cho "12h trước
  hạn", chỉ cần thêm điều kiện `homeworkWindowAllowed` (ngày thường = chỉ khung
  `evening`; cuối tuần = cả 3 khung) và cờ `schedule.homeworkSent` (reset theo
  `dateKey`, y hệt cách `notifySchedule` cũ hoạt động) để đảm bảo tối đa 1
  push/ngày cho phần bài tập, dù khung nào bắt được cơ hội gửi trước. Phần
  checklist cũ giữ nguyên hành vi 100%, không bị ảnh hưởng.
- **[26/08/2026] Chốt lịch sử hoàn thành to-do (`todoCompleteDays`) thay vì
  tính lại từ lịch hiện tại.** Lý do: `todosForDate()` luôn đọc danh sách
  to-do **hiện tại** (`p.todos`) để suy ra "ngày X có những to-do nào" — kể cả
  cho ngày trong QUÁ KHỨ. Nếu phụ huynh xoá 1 to-do mà bé từng bỏ sót, các
  ngày cũ bỗng "trông như" đã xong hết theo lịch mới, dù thực tế lúc đó chưa
  xong → streak nhảy vọt, mở khoá huy hiệu sai. Giải pháp: mỗi lần bé tick
  to-do hôm nay, chốt luôn kết quả `true/false` của NGÀY ĐÓ vào
  `todoCompleteDays[dateKey]` — một khi ngày đó trôi qua, giá trị này không
  còn bị ghi đè nữa (đông cứng vĩnh viễn), nên sửa/xoá to-do sau này không
  ảnh hưởng ngày cũ. Ngày chưa từng tương tác (dữ liệu cũ trước bản fix này)
  fallback về cách tính cũ để tương thích ngược.
- **[26/08/2026] Notification: để `title: ''` thay vì bỏ hẳn field.** Lý do:
  thử bỏ hẳn key `title` khỏi payload FCM thì `firebase-messaging-compat` ở
  `sw.js` có thể gọi `showNotification(undefined, ...)`, khiến 1 số trình
  duyệt hiện chữ **"undefined"** làm tiêu đề — chuỗi rỗng mới thực sự ẩn được
  tiêu đề mà không lộ lỗi hiển thị.
- **[26/08/2026] Bỏ hẳn `<input type="date">` native, tự vẽ lịch custom.**
  Lý do: iOS Safari có bug đã biết — wheel picker của input ngày không tự
  làm mờ/khoá ngày trước thuộc tính `min`, chỉ báo lỗi lúc submit form. Vì app
  không dùng `<form>` để tận dụng validation đó, nên hướng snap-back-sau-khi-
  chọn (thử trước) vẫn cho phép chọn được ngày quá khứ trong UI, trải nghiệm
  không tốt. Custom picker tái dùng lại style `.month-cal-*` sẵn có từ lịch
  theo dõi to-do để đồng bộ giao diện, không phát sinh thư viện ngoài.
- **[trước đó] Service worker network-first + `cache:'no-store'` cho core
  file.** Lý do: dù đã network-first, Safari/iOS vẫn có thể trả về bản JS/HTML
  cũ từ HTTP cache của trình duyệt (đặc biệt khi mở app từ Home Screen) nếu
  không ép `cache:'no-store'` ở tầng `fetch()`.

## Việc tồn đọng / Next steps

- ~~**[03/10/2026] Cần user xác nhận fix đồng bộ**~~ → **user xác nhận ổn (06/10/2026)**
  sau bản cô lập `json2` (04/10). Nguyên nhân user tự tổng kết, khớp phân tích: máy
  để mở lâu (code cũ) đẩy nguyên khối dữ liệu cũ lên mà không lấy bản mới từ
  server trước → ghi đè dữ liệu mới. Đã đề xuất thêm dòng trạng
  thái đồng bộ trong Cài đặt (lần đồng bộ cuối / lỗi) — **user quyết định KHÔNG
  làm** (03/10), không đề xuất lại. User muốn đồng bộ chạy ngầm hoàn toàn, KHÔNG
  hiện gì liên quan đồng bộ trên giao diện người dùng.
- **[03/10/2026] Log chẩn đoán đồng bộ chạy ngầm** (không UI): mỗi máy ghi lần kết
  nối máy chủ/gửi lên cuối + 10 lỗi gần nhất, gửi kèm lần đẩy dữ liệu vào field
  `syncLog.<deviceId>` của `families/{code}` (không tốn thêm lượt ghi). Khi máy
  lệch nhau: đọc doc qua Firestore REST API (đọc công khai bằng API key trong
  `FIREBASE_CONFIG`) để xem máy nào lỗi gì. Máy không có `syncLog` = chạy code cũ.

- **[30/09/2026] Cần user test trên điện thoại thật:** giao diện mới (sáng + tối),
  nút chuyển theme, bộ chọn icon ở các form **chưa bấm thử trên máy**: to-do, lịch
  học thêm, mốc thưởng, tặng phiếu quà, avatar hồ sơ bé (mới test form Việc cần làm).
- Việc cũ đang dùng icon đã bỏ khỏi kho (VD 🪥) vẫn hiển thị bình thường, chỉ không
  chọn lại được — không cần migrate.
- Font Nunito tải từ Google Fonts: offline lần đầu sẽ fallback font hệ thống (SW có
  cache lại sau lần tải đầu).
- Nên thêm `.DS_Store` vào `.gitignore`.

- **Cần user test tính năng "Ngày nghỉ" trên điện thoại thật** (mới verify
  bằng browser test — PIN, lịch tháng đánh dấu/bỏ đánh dấu, thu hồi sao,
  streak to-do giữ nguyên, câu động viên theo ngày...).
- **Cần user xác nhận fix hint huy hiệu to-do** (mốc kế tiếp tính theo streak
  hiện tại thay vì huy hiệu đã đạt) trên dữ liệu streak thật của bé — mới
  verify bằng browser mô phỏng nhiều mức streak.
- **Cần user xác nhận trên điện thoại thật** xem push notification đã hết
  hẳn dòng thừa "from Checklist" chưa sau bản fix đổi `short_name` (28/08) —
  bản fix trước đó (title) đã báo chưa hết, đây là lần fix thứ 2 cho cùng
  vấn đề, chưa có xác nhận tiếp theo từ user.
- **Thống kê tháng của Bài tập về nhà chỉ xem được THÁNG HIỆN TẠI** — do dữ
  liệu bị dọn khi qua tháng mới (xem "Quyết định kỹ thuật"), nên qua đầu
  tháng sau sẽ KHÔNG xem lại được số liệu tháng trước (không có kho lưu trữ
  nhiều tháng). Nếu sau này user muốn xem lịch sử nhiều tháng, cần đổi sang
  lưu counter tổng hợp riêng theo tháng (giống cách `todoCompleteDays` chốt
  cứng kết quả từng ngày cho to-do) thay vì giữ nguyên item — việc lớn hơn,
  chưa làm vì user chỉ yêu cầu "biết trong tháng" (đọc là tháng đang chạy).
- **Cron nhắc nhở giờ trigger từ cron-job.org (29/08), không còn `on.schedule`
  của GitHub Actions** — cần theo dõi thêm vài ngày xem cron-job.org gọi
  `workflow_dispatch` có đều đặn/đúng giờ hơn cơ chế cũ không (lý do đổi:
  cron GitHub Actions từng bị bỏ lịch hàng chục tiếng liền). Riêng khung
  `weekend_morning` (10h-11h T7/CN) và phần nhắc bài tập về nhà vẫn chưa có
  lần chạy thử `workflow_dispatch` thủ công nào để chắc chắn logic đúng —
  máy làm việc không có Node/Firebase credentials để tự chạy `node --check`
  hay test thật.
- **Cần user test thật trên iPhone** phần custom date-picker (từ phiên
  26/08) — đã verify bằng browser giả lập, chưa có xác nhận trên thiết bị
  thật.
- Chưa có `README.md` mô tả cách setup Firebase project mới / deploy từ đầu
  cho người khác join dự án (hiện tại chỉ có comment rải rác trong code).
- Luôn nhớ bump `CACHE_NAME` trong `sw.js` mỗi khi sửa `index.html`/`app.js`/
  `style.css` — xem quy ước trong `CLAUDE.md`.
