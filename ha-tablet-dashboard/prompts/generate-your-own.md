# Generate your own dashboard with an AI assistant

Copy **one** of the prompts below (English or Vietnamese), paste it into your AI assistant (Claude, ChatGPT, Gemini…), and answer its questions. You'll get back one self-contained HTML file for *your* tablet and *your* Home Assistant entities.

Afterwards, check the result:

```bash
npm install --no-save acorn
node tools/check-compat.js path/to/your-dashboard.html
```

- [English prompt](#english-prompt)
- [Prompt tiếng Việt](#prompt-tiếng-việt)

---

## English prompt

````text
You are a senior front-end + IoT engineer. Build me a Home Assistant wall-panel dashboard
for an OLD tablet, as ONE self-contained HTML file.

STEP 1: Before writing any code, ask me these questions and wait for my answers:
  1. Tablet model, Android version (or iOS version), RAM, and screen resolution/orientation.
     Which browser will I use on it?
  2. How I open Home Assistant: IP or hostname and port (e.g. http://<HA-IP>:8123),
     HTTP or HTTPS.
  3. Which theme: (a) home control panel, (b) Linux-terminal homelab panel, or (c) both
     (then produce two files).
  4. Which entities I have and want to see. I can paste a list from Developer tools > States,
     or just describe them (temperature/humidity sensors, lights, switches, cameras,
     air conditioners, System Monitor, AdGuard Home, others). Anything to hide?
  5. Language for labels, and 12h or 24h clock.
If I skip a question, choose a sensible default and tell me which one you chose.

STEP 2: Write the dashboard under these HARD CONSTRAINTS (they are why it runs on old hardware):

Compatibility
- JavaScript must be plain ES5: `var`, `function`, string concatenation with `+`.
  NO arrow functions, template literals, let/const, classes, destructuring, spread,
  optional chaining, async/await.
- Do not rely on ES2015+ built-ins either: no fetch, Promise, Object.assign, Array.from,
  Array#includes/find, String#startsWith/includes/padStart, Element.closest, classList, Map/Set.
  Use XMLHttpRequest with callbacks (set xhr.timeout and add a manual timeout fallback).
- CSS: flexbox only (add -webkit- prefixed flex properties). NO CSS Grid, NO CSS custom
  properties (--x / var()), NO `gap` on flex containers: use margins or padded cells.
  Write colours directly.
- Icons: inline SVG or Unicode characters only. NO icon fonts, web fonts, CDNs or libraries
  (no React, Vue, jQuery, Tailwind). Everything in one HTML file, zero dependencies.
- Light on resources: no heavy animations, no text-shadow glow, no continuous reflow.
  Update the DOM only when the content actually changed (cache the last HTML per panel).
  Pause polling and camera refresh while the page is hidden (Page Visibility API,
  including the webkit-prefixed event).
- Dark theme for 24/7 use: reduces glare, power and burn-in. Add optional night dimming
  (black overlay with configurable hours) and a tiny periodic pixel shift.

Security
- The Home Assistant long-lived access token must NEVER be hard-coded or written into the file.
- Show a first-run setup screen where I paste the token; validate it with GET /api/ before saving.
- Store it only in this device's localStorage (wrapped in try/catch). Provide a "forget token" button.
- Optionally accept a one-time `#token=...` in the URL, save it, and remove it from the
  address bar with history.replaceState.

Connection
- The file is served by Home Assistant from config/www/ at http://<HA-IP>:8123/local/<file>.html,
  so the page and the API are SAME-ORIGIN and no CORS setup is needed. Default base URL = ''.
- Call the REST API with header `Authorization: Bearer <token>`:
  GET /api/states, GET /api/config, POST /api/services/<domain>/<service> with a JSON body.
- Poll /api/states about every 10 s using a setTimeout chain (never overlapping requests).
  Clock updates every second.
- Error handling: 401/403 -> stop polling and show the setup screen with a clear message
  (mention that tokens are shown only once, and that ip_ban may block the IP after
  repeated failures). Network error or timeout -> keep the last data on screen, dim it,
  show "offline, retrying". Never hang or show a blank page.
- A reload button that appends ?v=<timestamp> to bypass the browser cache.

Entities (AUTO-DETECT from /api/states; do not hard-code my entity ids unless I ask)
- Temperature: device_class=temperature or unit °C/°F.
- Humidity: device_class=humidity, or unit % only if the id/name also looks like humidity
  (unit % alone also matches batteries and CPU use).
- Camera: domain camera; image from attributes.entity_picture (/api/camera_proxy/...),
  refresh ~1 s by preloading the next frame and swapping it in only after it loads.
- Switches/lights: domain switch/light -> toggle button calling /api/services/<domain>/toggle,
  with optimistic UI.
- Air conditioner: domain climate -> target temperature +/- (respect min_temp, max_temp,
  target_temp_step; debounce taps) via climate/set_temperature, and mode chips from
  hvac_modes via climate/set_hvac_mode.
- Server stats: System Monitor (processor_use, memory_use_percent or memory_usage,
  disk_use_percent or disk_usage for every disk, last_boot -> uptime, processor_temperature,
  load_1m/load_1_min) and AdGuard Home (dns_queries, dns_queries_blocked, blocked_ratio,
  rules_count, average processing speed, protection switch).
  Keep server sensors out of the home panel's room sensors.
- A HIDE list (exact ids or prefix*) and a per-metric OVERRIDES map for when detection misses.
- Missing/unknown/unavailable values render as "n/a" without breaking the layout.
- Escape all entity names before inserting them as HTML.

Themes
- Home panel: header with clock and online/offline indicator; sensor cards, a grid of toggles,
  a LIVE camera panel (tabs if several cameras), an AC card. Two columns on a landscape
  tablet, one column on narrow screens (mobile-first media query).
- Terminal panel: black background, phosphor-green monospace text, ASCII Tux logo, a
  neofetch-style block (user@host, HA version, uptime, load, CPU, memory, disks, entity count),
  "command outputs" for System Monitor and AdGuard Home, progress bars drawn with block
  characters (█░) coloured green/yellow/red by threshold, a blinking cursor (CSS only).
  Offer an ASCII fallback (#.) for fonts without block characters.

Code quality
- Clear English comments, meaningful names, one CONFIG object at the top with everything
  I might change, and a placeholder <HA-IP> wherever an address appears.
- Include a ?demo=1 mode with realistic fake data so the page can be previewed without
  Home Assistant.

STEP 3: Output
- The complete HTML file(s) in a single code block each, no omissions or "..." placeholders.
- Then short instructions: copy to <config>/www/ (restart HA once if www/ is new), open
  http://<HA-IP>:8123/local/<file>.html on the tablet, paste the token once, enable
  "Stay awake" in Developer options.
- Finally list the defaults you chose and anything I should double-check for my tablet.
````

---

## Prompt tiếng Việt

````text
Bạn là một kỹ sư front-end + IoT giàu kinh nghiệm. Hãy tạo cho tôi một dashboard treo tường
cho Home Assistant chạy trên một chiếc TABLET CŨ, dưới dạng MỘT file HTML tự chứa (self-contained).

BƯỚC 1: Trước khi viết code, hãy hỏi tôi các câu sau và chờ tôi trả lời:
  1. Model tablet, phiên bản Android (hoặc iOS), dung lượng RAM, độ phân giải và hướng màn hình.
     Tôi sẽ dùng trình duyệt nào trên đó?
  2. Tôi mở Home Assistant bằng địa chỉ nào: IP hoặc tên miền và cổng (vd. http://<HA-IP>:8123),
     HTTP hay HTTPS.
  3. Muốn theme nào: (a) bảng điều khiển nhà, (b) bảng homelab kiểu terminal Linux, hay
     (c) cả hai (khi đó xuất hai file).
  4. Tôi có những entity nào và muốn hiện cái nào. Tôi có thể dán danh sách từ
     Developer tools > States, hoặc chỉ mô tả (cảm biến nhiệt độ/độ ẩm, đèn, công tắc, camera,
     điều hòa, System Monitor, AdGuard Home, khác). Có entity nào cần ẩn không?
  5. Ngôn ngữ của nhãn, đồng hồ 12h hay 24h.
Nếu tôi bỏ qua câu nào, hãy tự chọn mặc định hợp lý và nói rõ bạn đã chọn gì.

BƯỚC 2: Viết dashboard theo các RÀNG BUỘC BẮT BUỘC sau (đây là lý do nó chạy được trên máy cũ):

Tương thích
- JavaScript thuần ES5: `var`, `function`, nối chuỗi bằng `+`.
  KHÔNG arrow function, template literal, let/const, class, destructuring, spread,
  optional chaining, async/await.
- Không dùng các hàm có sẵn từ ES2015 trở lên: không fetch, Promise, Object.assign, Array.from,
  Array#includes/find, String#startsWith/includes/padStart, Element.closest, classList, Map/Set.
  Dùng XMLHttpRequest với callback (đặt xhr.timeout và thêm bộ đếm timeout thủ công dự phòng).
- CSS: chỉ dùng flexbox (kèm thuộc tính flex có tiền tố -webkit-). KHÔNG CSS Grid, KHÔNG biến CSS
  (--x / var()), KHÔNG `gap` trên flex: dùng margin hoặc ô có padding. Ghi màu trực tiếp.
- Icon: chỉ inline SVG hoặc ký tự Unicode. KHÔNG icon font, web font, CDN hay thư viện ngoài
  (không React, Vue, jQuery, Tailwind). Mọi thứ trong một file HTML, không phụ thuộc gì.
- Nhẹ: không animation nặng, không text-shadow phát sáng, không reflow liên tục.
  Chỉ cập nhật DOM khi nội dung thật sự đổi (lưu lại HTML cũ của từng panel để so sánh).
  Tạm dừng polling và camera khi trang bị ẩn (Page Visibility API, kể cả sự kiện có tiền tố webkit).
- Theme nền tối để bật 24/7: đỡ chói, tiết kiệm điện, chống burn-in. Thêm tùy chọn làm tối
  ban đêm (lớp phủ đen theo khung giờ cấu hình được) và dịch layout vài pixel theo chu kỳ.

Bảo mật
- TUYỆT ĐỐI không hardcode hay ghi long-lived access token của Home Assistant vào file.
- Có màn hình thiết lập lần đầu để tôi dán token; kiểm tra bằng GET /api/ trước khi lưu.
- Chỉ lưu token trong localStorage của thiết bị (bọc try/catch). Có nút "quên token".
- Có thể nhận `#token=...` một lần trên URL, lưu lại, rồi xóa khỏi thanh địa chỉ bằng
  history.replaceState.

Kết nối
- File được Home Assistant phục vụ từ config/www/ tại http://<HA-IP>:8123/local/<file>.html,
  nên trang và API CÙNG ORIGIN, không cần cấu hình CORS. Base URL mặc định = ''.
- Gọi REST API với header `Authorization: Bearer <token>`:
  GET /api/states, GET /api/config, POST /api/services/<domain>/<service> kèm body JSON.
- Poll /api/states khoảng 10 giây một lần bằng chuỗi setTimeout (không để request chồng nhau).
  Đồng hồ cập nhật mỗi giây.
- Xử lý lỗi: 401/403 -> dừng poll và hiện màn hình thiết lập với thông báo rõ ràng (nhắc rằng
  token chỉ hiện một lần, và ip_ban có thể chặn IP sau nhiều lần sai). Lỗi mạng hoặc timeout ->
  giữ dữ liệu cũ trên màn hình, làm mờ, hiện "offline, đang thử lại". Không bao giờ treo hay
  trắng trang.
- Nút tải lại có thêm ?v=<timestamp> để bỏ qua cache trình duyệt.

Entity (TỰ ĐỘNG DÒ từ /api/states; không hardcode entity_id của tôi trừ khi tôi yêu cầu)
- Nhiệt độ: device_class=temperature hoặc đơn vị °C/°F.
- Độ ẩm: device_class=humidity, hoặc đơn vị % chỉ khi id/tên cũng giống độ ẩm
  (chỉ dựa vào % sẽ bắt nhầm pin và CPU).
- Camera: domain camera; ảnh lấy từ attributes.entity_picture (/api/camera_proxy/...),
  làm mới ~1 giây bằng cách tải trước khung hình kế tiếp và chỉ thay khi đã tải xong.
- Công tắc/đèn: domain switch/light -> nút bật/tắt gọi /api/services/<domain>/toggle,
  giao diện phản hồi ngay (optimistic UI).
- Điều hòa: domain climate -> chỉnh nhiệt +/- (theo min_temp, max_temp, target_temp_step;
  gom các lần chạm) qua climate/set_temperature, và các nút chế độ từ hvac_modes qua
  climate/set_hvac_mode.
- Thống kê server: System Monitor (processor_use, memory_use_percent hoặc memory_usage,
  disk_use_percent hoặc disk_usage cho từng ổ, last_boot -> uptime, processor_temperature,
  load_1m/load_1_min) và AdGuard Home (dns_queries, dns_queries_blocked, blocked_ratio,
  rules_count, tốc độ xử lý trung bình, công tắc protection).
  Không đưa cảm biến của server vào phần cảm biến phòng của bảng điều khiển nhà.
- Có danh sách HIDE (id chính xác hoặc tiền tố*) và bảng OVERRIDES theo từng chỉ số khi dò sai.
- Giá trị thiếu/unknown/unavailable hiện "n/a" và không làm vỡ giao diện.
- Escape mọi tên entity trước khi chèn vào HTML.

Theme
- Bảng điều khiển nhà: thanh trên cùng có đồng hồ và trạng thái online/offline; card cảm biến,
  lưới nút bật/tắt, panel camera LIVE (có tab nếu nhiều camera), card điều hòa. Hai cột khi
  tablet nằm ngang, một cột trên màn hẹp (media query mobile-first).
- Bảng terminal: nền đen, chữ monospace xanh phosphor, logo Tux bằng ASCII, khối kiểu neofetch
  (user@host, phiên bản HA, uptime, load, CPU, RAM, ổ đĩa, số entity), các "kết quả lệnh" cho
  System Monitor và AdGuard Home, thanh tiến trình vẽ bằng ký tự block (█░) đổi màu
  xanh/vàng/đỏ theo ngưỡng, con trỏ nhấp nháy (chỉ dùng CSS). Có phương án ASCII (#.) cho font
  không có ký tự block.

Chất lượng code
- Chú thích tiếng Anh rõ ràng, tên biến có nghĩa, một object CONFIG ở đầu chứa mọi thứ tôi có thể
  muốn đổi, và placeholder <HA-IP> ở mọi chỗ có địa chỉ.
- Có chế độ ?demo=1 với dữ liệu giả hợp lý để xem trước khi chưa có Home Assistant.

BƯỚC 3: Kết quả
- File HTML đầy đủ (mỗi file trong một code block), không lược bớt, không để "..." thay code.
- Sau đó là hướng dẫn ngắn: chép vào <config>/www/ (khởi động lại HA một lần nếu thư mục www mới
  tạo), mở http://<HA-IP>:8123/local/<file>.html trên tablet, dán token một lần, bật
  "Luôn bật màn hình" (Stay awake) trong Tùy chọn nhà phát triển.
- Cuối cùng liệt kê các mặc định bạn đã chọn và những điểm tôi nên kiểm tra lại cho tablet của mình.
````
