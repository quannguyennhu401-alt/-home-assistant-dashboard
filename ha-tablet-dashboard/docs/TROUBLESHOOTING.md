# Troubleshooting

Problems I (or the code) ran into on old hardware, and how to get past them.

## Installing apps on the tablet

**"There was a problem parsing the package" when installing an APK** (kiosk browser, F-Droid client, Home Assistant Companion…)
The APK was built for a newer Android than the tablet runs (5.1.1 on the SM-T285). Older releases of some apps may still exist, but you don't need any: this dashboard runs in the browser that's already on the tablet.

## Setup screen and tokens

**The setup screen keeps coming back / "token rejected (401)"**
The saved token no longer works: it was deleted in Home Assistant, mistyped, or the browser's data was cleared. Home Assistant shows a token only once when it's created, so there's no way to view it again. Create a new long-lived token and paste it.

**"403 Forbidden"**
After several failed logins Home Assistant's `ip_ban` (if enabled) blocks the IP. Open `config/ip_bans.yaml`, remove the tablet's IP, restart Home Assistant, then paste a valid token. The dashboards stop polling on the first 401/403 so they don't keep adding failed attempts.

**"Browser storage is disabled: the token works until this tab is closed"**
`localStorage` isn't available (private/incognito tab, or storage disabled). Use a normal tab.

**"Could not reach Home Assistant" on the setup screen**
The page isn't on the same origin as Home Assistant, or Home Assistant is down. Open the dashboard through `http://<HA-IP>:8123/local/...`, the same address you'd use for Home Assistant.

## Loading and caching

**`/local/home.html` returns 404**
The `www/` folder was created after Home Assistant started. Restart Home Assistant once. Also check the file name and that it's directly in `www/` (or match the subfolder in the URL).

**The tablet keeps showing an old version after you copied a new file**
Old browsers cache aggressively. Tap ↻ (home) or `[reload]` (terminal); it reloads with `?v=<timestamp>`. You can also open `home.html?v=2` by hand.

## Display

**Blank page, or everything stacked in one column on a big screen**
Typical of modern JavaScript/CSS on an old engine: arrow functions, `let`, CSS Grid or CSS variables make old WebViews skip the whole script or rule. The shipped files avoid all of that. If you edited them, run `node tools/check-compat.js` to find what slipped in.

**Progress bars show boxes or are misaligned**
The tablet's monospace font lacks `█` / `░`. Set `ASCII_BARS: true` in `terminal.html`.

**Text too small or too big**
Browser text scaling (in Chrome: Settings → Accessibility → Text scaling) and the system font size can override the CSS. Set them back to default/100 %, or change `font-size` on `html, body` in the file.

**Screen goes dark after a while**
Turn on *Developer options → Stay awake* and keep the tablet charging. Screen timeout applies otherwise.

## Data

**Terminal shows `n/a` for CPU / RAM / disk, or `sysmon: no System Monitor sensors found`**
Add the System Monitor integration and enable the sensors you need (several are disabled by default). If your entity ids differ (another language, renamed), pin them with `OVERRIDES`; see [CONFIGURATION.md](CONFIGURATION.md).

**`bash: adguard: command not found`**
The AdGuard Home integration isn't installed, or its entity ids don't contain `adguard`. Install it or use `OVERRIDES`.

**A sensor shows on the wrong card or not at all**
Check its `device_class` and unit in *Developer tools → States*. Hide unwanted ones with `HIDE`.

**Camera says "No signal"**
The camera entity is unavailable or `camera_proxy` returned an error. Open `http://<HA-IP>:8123/api/camera_proxy/<camera_entity_id>` while logged in to check. The dashboard retries every 3 s and recovers on the next state update (camera proxy tokens rotate every few minutes).

**Everything is greyed out with "Home Assistant is unreachable"**
The dashboard keeps the last data and retries every poll. Check Wi-Fi on the tablet and that Home Assistant is up. It recovers on its own.

## Performance

**The tablet gets warm or sluggish after hours**
- Keep only one dashboard tab open and close other apps.
- Raise `CAMERA_MS` (e.g. `3000`) or hide cameras; snapshots are the heaviest part.
- Raise `POLL_MS` to `20000`.
- Lower brightness; the backlight is the biggest heat source.
