# Hardware & browser compatibility

The dashboards are written for the **lowest common denominator** of old Android tablets: an un-updated Android 5 WebView on a Mali-400 GPU with 1.5 GB RAM. This page explains what that means in practice and how to judge your own device.

## Status legend

| Mark | Meaning |
|---|---|
| ✅ | Runs on a real device of this kind |
| 🟡 | Expected to work: the engine supports every feature listed below, but nobody has reported it yet |
| ❌ | Known or very likely not to work |

## Device matrix

| Device / class | Android | Browser engine | Status | Notes |
|---|---|---|---|---|
| **Samsung Galaxy Tab A6 7.0" SM-T285** (Unisoc/Spreadtrum SC9830, Mali-400, 1.5 GB RAM, 1280×800) | 5.1.1 | System WebView / stock browser | ✅ **Reference device** <!-- TODO(author): keep ✅ only after a full day of real use; note the browser + version you used --> | No custom ROM or Linux possible (closed SoC, no community kernel). Current Fully Kiosk / F-Droid client builds failed to install ("problem parsing the package"). Use the existing browser + *Stay awake*. |
| Other Android 5.0–5.1 tablets (Galaxy Tab 3/4, Tab E, Lenovo Tab 2, Asus ZenPad…) | 5.0–5.1 | Chromium-based WebView (updatable via Play Store) | 🟡 | Same engine family as the reference device. |
| Amazon Fire tablets (Fire OS 5, Android 5.1 base) | 5.1 | Silk (Chromium) | 🟡 | Silk is Chromium-based; sideloading not needed. |
| Android 6.0–9 tablets | 6–9 | Chromium WebView | 🟡 | Kiosk apps may also install here; this page still works without them. |
| Android 4.4 KitKat | 4.4 | Chromium 30 (4.4.0–4.4.2) / 33 (4.4.3+) WebView, not updatable | 🟡 untested | No `fetch`/`Promise` is used, so it has a chance. Old Chrome-for-Android builds may also be available. |
| Android 4.0–4.3 | 4.0–4.3 | Stock WebKit "Browser" | ❌ | Only the 2009 `display: -webkit-box` flexbox syntax, so the layout breaks. A third-party browser (if one still installs) is the only route. |
| Old iPads (iOS 9–12 Safari) | n/a | WebKit | 🟡 untested | Unprefixed flexbox from Safari 9. *Guided Access* works as a kiosk mode. |

*Have another device running? Open a pull request adding a row (device, Android version, browser and its version, what works, what doesn't).*

## Feature requirements

Everything the dashboards rely on, and roughly when it arrived in Chromium (the engine behind Android's WebView). Android 5.0 shipped a WebView based on Chromium 37, which already covers all of it.

| Feature | Used for | Chromium | Notes |
|---|---|---|---|
| ES5 (`JSON`, `Array#forEach`, `String#trim`, strict mode) | All logic | ≤ 20 | No ES2015+ syntax anywhere (checked by `tools/check-compat.js`). |
| `XMLHttpRequest` level 2 (`onload`, `timeout`) | REST calls | ~29 | A manual timer backs up `xhr.timeout` where it's missing. `fetch` (Chromium 42) and `Promise` (32) are deliberately **not** used. |
| `localStorage` | Token storage | ≤ 20 | Wrapped in `try/catch`; private mode or disabled storage falls back to "this session only". |
| Flexbox, unprefixed | Layout | 29 | `-webkit-` prefixed properties included for 21–28. No CSS Grid (57), no `gap` on flex (84). |
| CSS animations | Blinking cursor only | 43 unprefixed | `-webkit-` keyframes included. |
| `object-fit` | Camera image | 31 | Without it the image is stretched, nothing breaks. |
| Inline SVG / SVG data URI in `<img>` | Icons, demo camera | ≤ 20 | |
| Page Visibility API | Pause polling when the screen is off | 33 (prefixed earlier) | `webkitvisibilitychange` handled too. |
| `history.replaceState` | Remove `#token=` from the address bar | ≤ 20 | |

Explicitly avoided: CSS Grid, CSS custom properties (`--x`, `var()`), flex `gap`, arrow functions, template literals, `let`/`const`, classes, destructuring, optional chaining, `async`/`await`, `fetch`, `Promise`, `Object.assign`, `Array.from`, `Element.closest`, `classList`, web fonts and icon fonts.

## How to check your own tablet

1. Open the demo on the tablet: copy the dashboards anywhere it can reach (or into Home Assistant's `www/`) and open `home.html?demo=1`. If cards, toggles, the camera placeholder and the AC card show up, the engine is good enough.
2. Find the engine version: open `chrome://version` in Chrome, or any "what is my user agent" page in the stock browser, and look for `Chrome/<number>`.
3. Watch it for an hour. Memory leaks and thermal throttling only show up over time. On 1.5 GB RAM, close other apps and keep only one dashboard tab open.

## Tablet preparation tips

- **Stay awake while charging:** Settings → About device → Software info → tap *Build number* 7 times → Developer options → *Stay awake*.
- **Lower brightness** and rely on the dashboard's night dimming; a dark theme saves power on LCDs too because the backlight can stay low.
- **Battery health:** a tablet on a charger 24/7 ages its battery. If your device or a smart plug allows it, keep the charge between roughly 40–80 %, for example with a Home Assistant automation on the plug.
- **Disable automatic system updates and app auto-updates** so nothing pops up over the dashboard.
- **Lock rotation** to landscape for the two-column layout.
