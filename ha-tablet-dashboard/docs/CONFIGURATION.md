# Configuration & auto-detection

Each dashboard is one HTML file. Near the top of its `<script>` there is a `CONFIG` object; that's the only place you normally edit. After editing, tap reload on the tablet.

> Keep personal edits (IP addresses, entity ids) in a copy named `*.local.html`: `.gitignore` excludes those, so nothing private ends up in your fork.

## Shared options (both files)

| Option | Default | Description |
|---|---|---|
| `HA_URL` | `''` | Base URL of Home Assistant. Empty = same origin as the page, the intended setup (`/local/`). |
| `POLL_MS` | `10000` | Interval for `GET /api/states`. Lower values cost battery and CPU on the tablet and the server. |
| `TIMEOUT_MS` | `8000` | After this, a request counts as failed and the dashboard shows "offline". |
| `HIDE` | `[]` | Entity ids to ignore everywhere. `'light.hallway'` hides one; `'switch.adguard_home_*'` hides all with that prefix. |
| `DIM` | `{ from: 23, to: 6, opacity: 0.55 }` | Black overlay during these local hours. `null` turns it off. |
| `PIXEL_SHIFT_MS` | `180000` | Moves the layout by 1–3 px on this interval to reduce burn-in. `0` turns it off. |
| `TOKEN_KEY` | `'ha_tablet_dash.token'` | `localStorage` key. Both files use the same key, so one setup covers both. |
| `DAYS`, `MONTHS` | English | Labels for the clock; translate freely (e.g. `['CN','T2','T3','T4','T5','T6','T7']`). |

## `home.html` options

| Option | Default | Description |
|---|---|---|
| `CAMERA_MS` | `1000` | Delay between camera snapshots. The next frame is requested only after the previous one loaded. |
| `TEMP_DEBOUNCE_MS` | `700` | Taps on +/− are collected and sent as one `set_temperature`. |
| `TOGGLE_DOMAINS` | `['switch', 'light']` | Domains shown as toggle buttons. Add `'fan'` or `'input_boolean'` if you like; they support `toggle` too. |
| `MAX_SENSORS` | `8` | Maximum sensor cards. |
| `MAX_TOGGLES` | `12` | Maximum toggle buttons. |

## `terminal.html` options

| Option | Default | Description |
|---|---|---|
| `PROMPT_USER` | `'admin'` | User shown in `admin@host:~$`. |
| `HOSTNAME` | `''` | Empty = slug of Home Assistant's location name (`/api/config`). |
| `HOST_MODEL` | `''` | Optional neofetch "Host" line, e.g. `'HP t540 thin client'`. |
| `PCT_WARN` / `PCT_CRIT` | `70` / `90` | Yellow / red thresholds for CPU, memory, swap, disks. |
| `TEMP_WARN` / `TEMP_CRIT` | `65` / `80` | Yellow / red thresholds for CPU temperature (°C). |
| `BAR_WIDTH` | `20` | Characters per bar. |
| `ASCII_BARS` | `false` | `#`/`.` instead of `█`/`░` for fonts without block characters. |
| `OVERRIDES` | all `''` | Pin a metric to an exact entity id (see below). |
| `CONFIG_POLL_MS` | `600000` | How often `/api/config` (version, location) is re-read. |

## Auto-detection rules

Nothing is hard-coded to a particular home. Every poll, the dashboards classify the entities returned by `/api/states` (minus the `HIDE` list).

### Home panel

| Card | Rule |
|---|---|
| Temperature | `sensor.*` with `device_class: temperature`, or unit `°C` / `°F` |
| Humidity | `sensor.*` with `device_class: humidity`, **or** unit `%` *and* `humid`/`moist`/`do_am` in the id or name |
| Toggles | domains in `TOGGLE_DOMAINS`; unavailable ones are shown greyed out and disabled |
| Camera | domain `camera`; image from `attributes.entity_picture` (`/api/camera_proxy/...`), one tab per camera |
| Air conditioner | domain `climate`; `temperature`, `current_temperature`, `min_temp`, `max_temp`, `target_temp_step`, `hvac_modes` |

System Monitor and AdGuard sensors (`sensor.system_monitor_*`, `sensor.processor_*`, `*adguard*` …) are excluded from the home panel, since a CPU temperature is not a room temperature.

Why the extra humidity condition? Unit `%` alone also matches battery level, CPU use and signal strength.

### Terminal

| Metric | Entity id pattern | Extra condition |
|---|---|---|
| `cpu` | `processor_use` | unit `%` |
| `memory` | `memory_use_percent` or `memory_usage` | unit `%` |
| `swap` | `swap_use_percent` or `swap_usage` | unit `%` |
| disks (all) | `disk_use_percent` or `disk_usage` | unit `%`; label = the mount path at the end of the friendly name |
| `cpu_temp` | `processor_temperature` or `cpu_temp` | |
| `last_boot` | `last_boot` | uptime = now − timestamp |
| `load_1/5/15` | `load_1m` / `load_1_min` (and 5, 15) | |
| `dns_queries` | `adguard…dns_queries` (end of id) | |
| `dns_blocked` | `adguard…dns_queries_blocked` (end of id) | |
| `blocked_ratio` | `adguard…blocked_ratio` | computed from queries/blocked if missing |
| `rules_count` | `adguard…rules_count` | |
| `processing_speed` | `adguard…processing_speed` | |
| `protection` | `switch.adguard…protection` | |

The patterns cover both the older YAML-style names (`sensor.processor_use`, `sensor.memory_use_percent`, `sensor.load_1m`) and the current UI integration's names (`sensor.system_monitor_processor_use`, `sensor.system_monitor_memory_usage`, `sensor.system_monitor_load_1_min`).

### When detection gets it wrong

Entity ids depend on your language and on renames. Pin a metric explicitly:

```js
OVERRIDES: {
  cpu: 'sensor.may_chu_cpu',            // your own entity id
  memory: 'sensor.may_chu_ram_percent',
  dns_queries: 'sensor.adguard_truy_van_dns'
  // leave the rest ''
}
```

Find entity ids in *Settings → Devices & services → Entities* or *Developer tools → States*.

## Missing data

Any value that's absent, `unknown` or `unavailable` renders as `n/a`. Layout never depends on a value being present.
