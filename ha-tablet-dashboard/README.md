# ha-tablet-dashboard

**Turn an old Android tablet into a Home Assistant wall panel with one static HTML file. No app, no build, no flashing.**

[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
![No build](https://img.shields.io/badge/build-none-brightgreen.svg)
![Works on Android 5+](https://img.shields.io/badge/Android-5.0%2B-3DDC84.svg?logo=android&logoColor=white)
![ES5 only](https://img.shields.io/badge/JavaScript-ES5%20only-f7df1e.svg)
![Dependencies: 0](https://img.shields.io/badge/dependencies-0-blue.svg)

<!-- Replace with a real photo/GIF of your tablet on the wall: docs/screenshots/demo.gif -->
<p align="center">
  <img src="docs/screenshots/home.png" alt="Home dashboard on a Galaxy Tab A6" width="48%">
  <img src="docs/screenshots/terminal.png" alt="Terminal dashboard on a Galaxy Tab A6" width="48%">
</p>

> **Try it without Home Assistant:** open `dashboards/home.html?demo=1` or `dashboards/terminal.html?demo=1` in any browser.
> <!-- If you enable GitHub Pages for this repo, link the live demo here:
> https://<your-github-username>.github.io/ha-tablet-dashboard/dashboards/home.html?demo=1 -->

---

## Contents

- [Why](#why)
- [Features](#features)
- [Hardware compatibility](#hardware-compatibility)
- [Quick start](#quick-start)
- [Bắt đầu nhanh (Tiếng Việt)](#bắt-đầu-nhanh-tiếng-việt)
- [Architecture](#architecture)
- [Configuration](#configuration)
- [Troubleshooting](#troubleshooting)
- [Generate your own in 1 minute](#generate-your-own-in-1-minute)
- [Lessons learned](#lessons-learned)
- [Development](#development)
- [License](#license)

## Why

Millions of Android tablets from 2014–2017 (Android 5–6, 1–2 GB RAM) sit in drawers because the Play Store no longer offers apps for them. Their screens still work fine, and a wall panel only needs to show a few numbers and a couple of buttons.

This project re-uses them as **always-on smart-home panels**:

- **Less e-waste.** A working screen gets a second life instead of a landfill.
- **A cheap panel.** A used 7" tablet costs a fraction of a commercial wall panel.
- **Nothing to install.** The dashboard is a single HTML file served by Home Assistant. The tablet only needs the browser it already has.

**Reference device:** Samsung Galaxy Tab A6 7.0" **SM-T285**: Android 5.1.1, Unisoc/Spreadtrum SC9830, Mali-400 GPU, 1.5 GB RAM, 8 GB storage, 1280×800 screen. Everything here is written for and tuned against that spec.

## Features

Two self-contained dashboards that share one token setup:

| `dashboards/home.html`: home control panel | `dashboards/terminal.html`: homelab terminal |
|---|---|
| Temperature and humidity sensor cards | Tux ASCII logo and a `neofetch`-style block (HA version, uptime, load, CPU, memory) |
| Switches and lights grid with one-tap toggle | `sysmon --bars`: CPU, memory, swap, every disk, CPU temperature as `█░` bars |
| Live camera panel (~1 fps snapshots, tabs for several cameras) | `adguard --stats`: queries, blocked count and ratio, rules, average processing time, protection on/off |
| Air conditioner card: target temperature +/−, HVAC mode chips | `ha --summary`: lights/switches/automations on, unavailable entities |
| Clock (updates every second), online/offline indicator | Green/yellow/red thresholds, blinking cursor, live `date` |

Shared behaviour:

- **Auto-detection** of entities from `/api/states`. No entity ids are hard-coded; a `HIDE` list hides what you don't want.
- **Resilient:** a wrong token shows a clear message and stops polling; when Home Assistant is offline the last data stays on screen (dimmed) with an "offline, retrying" banner.
- **Built for 24/7:** dark theme, night dimming, a 1–3 px layout shift every few minutes against burn-in, polling pauses while the screen is off.
- **Demo mode** (`?demo=1`) with fake data, handy for screenshots and for anyone without Home Assistant.

## Hardware compatibility

| Device | Android / WebView | Status | Notes |
|---|---|---|---|
| **Samsung Galaxy Tab A6 7.0" SM-T285** (Unisoc SC9830, Mali-400, 1.5 GB) | 5.1.1 | ✅ Reference device <!-- TODO(author): confirm after a full day on the wall --> | Use the browser that's already installed; turn on **Stay awake** in Developer options. |
| Other Android 5.x tablets | 5.0–5.1, system WebView | 🟡 Expected | Same engine family as the reference device. |
| Android 6–9 tablets | 6.0+ | 🟡 Expected | Newer engines; kiosk apps may also install here. |
| Android 4.4 KitKat | Chromium 30–33 WebView | 🟡 Possible, untested | No `fetch`/`Promise` needed, so it may work. |
| Android 4.0–4.3 | Stock WebKit browser | ❌ Unlikely | Only the old 2009 flexbox syntax; layout breaks. |

Practical notes from the reference device:

- **You can't flash Linux on it.** The SoC is closed and there is no community kernel, so postmarketOS-style projects are out.
- **Current kiosk apps don't install.** Recent Fully Kiosk Browser and F-Droid client builds target newer Android; on Android 5.1.1 they failed to install (see [Troubleshooting](#troubleshooting)).
- **The built-in browser is enough.** Open the page, then add it to the home screen if you like.
- **Keep the screen on while charging:** *Settings → About device → Software info → tap Build number 7× → Developer options → Stay awake*.

More devices, feature-by-feature engine requirements and how to report your own tablet: [docs/COMPATIBILITY.md](docs/COMPATIBILITY.md).

## Quick start

1. **Create a token.** In Home Assistant: *Profile → Security → Long-lived access tokens → Create token*. Copy it now: Home Assistant shows it only once.
2. **Copy the dashboards** into the `www` folder of your Home Assistant config:
   ```
   <config>/www/home.html
   <config>/www/terminal.html
   ```
   If `www/` did not exist before, restart Home Assistant once so it starts serving `/local/`.
3. **Open on the tablet:** `http://<HA-IP>:8123/local/home.html` (for example the address you already use for Home Assistant).
4. **Paste the token** on the setup screen. It is saved in this tablet's browser only, and `terminal.html` reuses it.

Optional: install the **System Monitor** and **AdGuard Home** integrations to fill the terminal dashboard.

Step-by-step guide with tablet preparation (Stay awake, auto-rotate, home-screen shortcut): [docs/INSTALL.md](docs/INSTALL.md).

## Bắt đầu nhanh (Tiếng Việt)

1. **Tạo token:** trong Home Assistant vào *Hồ sơ (Profile) → Bảo mật (Security) → Mã truy cập dài hạn (Long-lived access tokens) → Tạo*. Sao chép ngay, vì token chỉ hiện **một lần**.
2. **Chép file** `home.html` và `terminal.html` vào thư mục `<config>/www/` của Home Assistant. Nếu thư mục `www` mới tạo, hãy khởi động lại Home Assistant một lần.
3. **Mở trên tablet:** `http://<HA-IP>:8123/local/home.html`.
4. **Dán token** ở màn hình thiết lập. Token chỉ lưu trong trình duyệt của tablet (localStorage), không nằm trong file.
5. Trên tablet: bật **Tùy chọn nhà phát triển → Luôn bật màn hình (Stay awake)** để màn hình sáng khi đang sạc.

Chưa có Home Assistant? Mở `home.html?demo=1` để xem với dữ liệu mẫu.

## Architecture

```mermaid
flowchart LR
  subgraph Tablet["Old tablet (Android 5.1.1 browser)"]
    UI["home.html / terminal.html<br/>ES5 + flexbox, one file each"]
    LS[("localStorage<br/>long-lived token")]
    UI --- LS
  end
  subgraph HA["Home Assistant :8123 (same origin)"]
    LOCAL["/local/*.html<br/>served from config/www/"]
    STATES["GET /api/states<br/>every 10 s"]
    SVC["POST /api/services/&lt;domain&gt;/&lt;service&gt;"]
    CAM["GET /api/camera_proxy/&lt;camera&gt;<br/>~1 fps"]
  end
  UI -- "1. page load" --> LOCAL
  UI -- "2. Authorization: Bearer token" --> STATES
  UI -- "3. toggle / set_temperature / set_hvac_mode" --> SVC
  UI -- "4. snapshots" --> CAM
  STATES --> SI["System Monitor and AdGuard Home sensors,<br/>lights, switches, climate, cameras"]
```

**Why `/local/`?** Home Assistant serves `config/www/` at `http://<HA-IP>:8123/local/`. The page and the API then share one origin, so the browser never makes a cross-origin request: **no CORS configuration, no proxy, no backend.** The HTML file itself is public on your LAN, which is fine because it contains no secrets. The token is typed on the device and kept in that device's `localStorage`; every API call sends it as `Authorization: Bearer <token>`.

Design choices worth noting:

- **`XMLHttpRequest` with callbacks instead of `fetch`/`Promise`.** `fetch` arrived in Chromium 42 and `Promise` in 32; a tablet that never updated its WebView may be older. XHR works everywhere.
- **Polling with a `setTimeout` chain, not `setInterval`.** A slow response delays the next poll instead of stacking requests on a 1.5 GB device.
- **DOM writes only when the markup changed.** Each panel caches its last HTML string; most polls change nothing and cost no layout.
- **Camera frames are preloaded off-screen** and swapped in when loaded, so a slow camera lowers the frame rate instead of queueing requests.
- **Optimistic UI** for toggles and a 700 ms debounce for temperature taps, so the panel feels instant even with a slow round trip.

## Configuration

Each file starts its script with a `CONFIG` object. The most useful settings:

| Setting | Default | What it does |
|---|---|---|
| `HA_URL` | `''` | Leave empty when served from `/local/`. Only set `http://<HA-IP>:8123` if you host the file elsewhere (then you must allow CORS). |
| `POLL_MS` | `10000` | State refresh interval. |
| `CAMERA_MS` | `1000` | Camera snapshot interval (home). |
| `HIDE` | `[]` | Entity ids to hide; `'switch.adguard_home_*'` hides by prefix. |
| `TOGGLE_DOMAINS` | `['switch','light']` | Which domains appear as toggle buttons (home). |
| `OVERRIDES` | all `''` | Pin a terminal metric to an exact entity id when auto-detection misses (terminal). |
| `HOSTNAME`, `HOST_MODEL`, `PROMPT_USER` | | Cosmetics for the terminal prompt and neofetch block. |
| `DIM` | `23 → 6, 0.55` | Night dimming overlay; `null` disables. |
| `ASCII_BARS` | `false` | Use `#`/`.` instead of `█`/`░` if your font lacks block characters (terminal). |

Detection rules and every option: [docs/CONFIGURATION.md](docs/CONFIGURATION.md).

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| "**There was a problem parsing the package**" when installing a kiosk or F-Droid APK | The APK targets a newer Android than 5.1.1 | You don't need an app. Use the built-in browser with this page. |
| The **setup screen appears again** / "token rejected (401)" | Token deleted, mistyped or lost. Home Assistant shows a token only once | Create a new long-lived token and paste it. |
| "403 Forbidden" after several attempts | Home Assistant's `ip_ban` banned the tablet after failed logins | Remove the tablet's IP from `config/ip_bans.yaml`, restart HA, paste a valid token. The dashboard stops polling on 401/403 so it does not make this worse. |
| An **old version** of the page keeps showing | Browser cache | Tap ↻ / `[reload]` (adds `?v=<timestamp>`), or open `home.html?v=2`. |
| `/local/home.html` returns 404 | `www/` was created after HA started | Restart Home Assistant once. |
| **Broken layout** or a blank page on an old WebView | Modern JS/CSS (arrow functions, CSS Grid, CSS variables) | Already avoided: the code is ES5 + flexbox and checked by `tools/check-compat.js`. If you edited the file, run the check. |
| Bars look like boxes or don't line up | The tablet's monospace font lacks `█░` | Set `ASCII_BARS: true` in `terminal.html`. |
| Terminal shows `n/a` for CPU/RAM/disk | System Monitor not installed or names differ | Add the System Monitor integration, or set `OVERRIDES`. |

More cases: [docs/TROUBLESHOOTING.md](docs/TROUBLESHOOTING.md).

## Generate your own in 1 minute

Want a dashboard laid out for *your* tablet and *your* entities instead of auto-detection?

1. Open [`prompts/generate-your-own.md`](prompts/generate-your-own.md) and copy the prompt (English or Vietnamese).
2. Paste it into your AI assistant (Claude, ChatGPT, …).
3. Answer its few questions: tablet model and Android version, Home Assistant address, which theme (home panel, terminal or both), and which entities you have.
4. You get back one self-contained HTML file that follows the same rules as this repo (ES5, flexbox only, token in `localStorage`, served from `/local/`) plus where to put it.

Run `node tools/check-compat.js your-file.html` on the result to make sure nothing modern slipped in.

## Lessons learned

Things I only understood after fighting real old hardware:

- **"Runs in a browser" is not one target.** The Tab A6 has a 1280×800 screen, but after the density scaling the page only sees roughly 850–960 CSS px of width in landscape, minus the browser's toolbar. I designed for that (two columns from 760 px), not for the panel's pixel count.
- **Syntax is the easy part.** A linter catches `=>` and `let`; it does not catch `fetch`, `Promise`, `Array.prototype.includes` or `Element.closest`, which parse fine and then crash on an old engine. The compatibility check therefore looks for those APIs too.
- **`unit: %` is not humidity.** Battery level, CPU use and signal strength all report `%`. Auto-detection needs `device_class`, or a humidity-like name, before trusting the unit.
- **A bad token can lock you out.** Polling every 10 s with a wrong token trips Home Assistant's `ip_ban`. Stopping on the first 401/403 is a safety feature, not just politeness.
- **The cheapest animation is none.** On a Mali-400, text-shadow "glow" and scanline overlays cost more than they add. The terminal keeps exactly one tiny animation: the cursor.
- **Some doors are closed.** No custom ROM, no Linux, no modern kiosk app. Working within the browser that already exists turned out to be the most robust route.

## Development

No build step. Edit the HTML, refresh the tablet.

```bash
npm install --no-save acorn jsdom   # dev-only, not needed to run the dashboards
node tools/check-compat.js          # ES5 syntax, banned APIs, no grid / CSS variables / gap, no external files, no tokens
node tools/smoke-test.js            # both dashboards against a mock Home Assistant API
```

The same checks run in GitHub Actions on every push (`.github/workflows/check.yml`). See [CONTRIBUTING.md](CONTRIBUTING.md) for conventions and commit messages.

## License

[MIT](LICENSE). Not affiliated with Home Assistant, Samsung or AdGuard.
