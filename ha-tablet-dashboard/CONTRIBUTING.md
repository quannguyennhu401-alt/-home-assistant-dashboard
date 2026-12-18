# Contributing

Thanks for helping old tablets stay useful. Contributions of all sizes are welcome, especially **reports from devices other than the reference tablet**.

## Ground rules

The whole point of this repo is that it runs on very old browsers. Every change to `dashboards/*.html` must keep these rules:

1. **JavaScript is ES5 only.** `var`, `function`, `+` for strings, `XMLHttpRequest` with callbacks. No arrow functions, template literals, `let`/`const`, classes, `async`/`await`, optional chaining, and no ES2015+ built-ins (`fetch`, `Promise`, `Object.assign`, `Array.from`, `includes`, `startsWith`, `closest`, `classList`…).
2. **CSS is flexbox only.** No CSS Grid, no custom properties (`--x`, `var()`), no `gap`. Write colours directly. Add `-webkit-` prefixes for flex properties.
3. **Each dashboard stays one self-contained file.** No external scripts, stylesheets, fonts, icon fonts or CDNs. Icons are inline SVG or Unicode.
4. **No secrets.** Never commit a token, a real IP address or personal entity ids. Use `<HA-IP>` placeholders. Personal copies go in `*.local.html` (git-ignored).
5. **Auto-detect, don't hard-code.** New features should discover entities from `/api/states` and degrade to `n/a`.
6. **Be gentle with the hardware.** Update the DOM only when content changes; avoid continuous animations, shadows and blur.

## Before opening a pull request

```bash
npm install --no-save acorn jsdom
node tools/check-compat.js   # must pass
node tools/smoke-test.js     # must pass
```

Then, if you can, open the page on a real old device and mention the device, Android version and browser version in the PR.

## Reporting a device

Open an issue (or a PR editing `docs/COMPATIBILITY.md`) with:

- Device model, Android version, browser + version (`chrome://version` or a user-agent page)
- Which dashboard(s) you ran and for how long
- What works, what doesn't, screenshots if possible

## Commit messages

This repo uses [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <short summary in the imperative>
```

Types: `feat`, `fix`, `docs`, `perf`, `refactor`, `test`, `ci`, `chore`. Scopes: `home`, `terminal`, `docs`, `prompts`, `tools`.

Examples:

```
feat(home): add fan domain to toggle grid
fix(terminal): parse last_boot timestamps with microseconds
perf(home): skip camera refresh while the page is hidden
docs(compat): add Lenovo Tab 2 A7-10 (Android 5.0)
```

### Suggested history for the initial import

If you are creating the repository from scratch, this sequence gives a clean, readable history:

```bash
git init -b main
git add LICENSE .gitignore
git commit -m "chore: initialize repository with MIT license and gitignore"
git add dashboards/home.html
git commit -m "feat(home): add ES5 home control panel with sensors, toggles, camera and climate"
git add dashboards/terminal.html
git commit -m "feat(terminal): add terminal-style homelab dashboard with System Monitor and AdGuard stats"
git add tools/
git commit -m "test(tools): add ES5/flexbox compatibility check and mock Home Assistant smoke test"
git add .github/
git commit -m "ci: run compatibility check and smoke test on every push"
git add docs/
git commit -m "docs: add install guide, configuration, compatibility matrix and troubleshooting"
git add prompts/
git commit -m "docs(prompts): add bilingual prompt to generate a custom dashboard"
git add README.md CONTRIBUTING.md
git commit -m "docs: add README and contributing guide"
git remote add origin https://github.com/<your-github-username>/ha-tablet-dashboard.git
git push -u origin main
```
