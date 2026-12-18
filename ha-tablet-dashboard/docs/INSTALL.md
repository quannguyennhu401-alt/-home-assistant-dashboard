# Installation guide

This guide assumes Home Assistant is already running on your network (Home Assistant OS, Container or Core) and reachable at `http://<HA-IP>:8123`.

## 1. Create a long-lived access token

1. In Home Assistant, click your user name (bottom left) → **Security** tab.
2. Scroll to **Long-lived access tokens** → **Create token**, name it e.g. `wall-tablet`.
3. **Copy the token immediately.** Home Assistant shows it only once. If you lose it, delete it and create a new one.

> Tip: a dedicated, non-admin Home Assistant user for the tablet limits what a stolen token could do. Create the user under *Settings → People → Users*, log in as that user once, and create the token there.

## 2. Copy the dashboards into `www/`

Home Assistant serves the folder `<config>/www/` at `http://<HA-IP>:8123/local/`.

| Installation | Where `<config>` is | Easy way to copy |
|---|---|---|
| Home Assistant OS | `/config` | *File editor* or *Samba share* add-on |
| Container (Docker) | the folder mounted to `/config` | copy on the host |
| Core (venv) | usually `~/.homeassistant` | copy on the host |

```
<config>/
└── www/
    ├── home.html
    └── terminal.html
```

You can use a subfolder (`www/tablet/home.html` → `/local/tablet/home.html`); keep both files in the same folder so the `[home]` / `>_` links work.

**If `www/` did not exist before, restart Home Assistant once.** It only starts serving `/local/` when the folder exists at startup.

> The files under `/local/` are readable by anyone on your network without logging in. That is fine here because the HTML contains no secrets: the token is typed on the tablet and stored only there. Never paste a token into the HTML file.

## 3. (Optional) Add the integrations the terminal reads

- **System Monitor**: *Settings → Devices & services → Add integration → System Monitor*. Then enable the sensors you want (processor use, memory usage, disk usage for each mount, last boot, load, processor temperature); several are disabled by default.
- **AdGuard Home**: *Add integration → AdGuard Home*, pointing to your AdGuard instance.

The terminal shows `n/a` or `command not found` for anything missing, without breaking.

## 4. Prepare the tablet

1. Connect it to the same Wi-Fi as Home Assistant.
2. **Developer options → Stay awake** (Settings → About device → Software info → tap *Build number* 7 times first).
3. Lock rotation to landscape, lower the brightness, disable auto-updates.
4. Optional: give the tablet a fixed IP (DHCP reservation in your router) so it's easy to find and to exclude from `ip_ban` problems.

## 5. Open the dashboard

1. In the tablet's browser open `http://<HA-IP>:8123/local/home.html`.
2. Paste the token and tap **Connect**. The page checks it against `/api/` before saving.
3. Tap `>_` for the terminal dashboard. It reuses the same token (same origin, same `localStorage`).
4. Use the browser menu's **Add to home screen** for a one-tap shortcut. Depending on the browser version it may open without the address bar.

### Getting the token onto the tablet without typing it

Typing a 180-character token on a 7" screen is painful. Options:

- Put it in a note or message you can open on the tablet, copy it there, then delete the note.
- **One-time link:** open `http://<HA-IP>:8123/local/home.html#token=<TOKEN>` once. The part after `#` never leaves the tablet (browsers don't send it to the server), and the page removes it from the address bar right after saving. It can still remain in the browser's history, so clear that afterwards.

## 6. Updating

Copy the new HTML over the old one, then tap ↻ (home) or `[reload]` (terminal). That reloads with `?v=<timestamp>` so the browser cannot show a cached copy. Your token stays saved.

## Using a hostname or HTTPS

- Opening `http://homeassistant.local:8123/local/home.html` works if the tablet resolves mDNS names; older Android often doesn't, so the IP is safer.
- If you reach Home Assistant through HTTPS or a reverse proxy, open the dashboard through the **same** address. Origin = scheme + host + port; as long as page and API share it, nothing else is needed.
- Hosting the HTML on another server is possible (`CONFIG.HA_URL = 'http://<HA-IP>:8123'`), but then you must add that server's origin to `http: cors_allowed_origins` in `configuration.yaml`. The `/local/` route avoids all of this.
