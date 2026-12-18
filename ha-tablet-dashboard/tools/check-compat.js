#!/usr/bin/env node
/*
 * check-compat.js: guard rails for old WebViews. Not a build step; the dashboards
 * run as-is. This only fails loudly if a change sneaks in something an Android 5
 * WebView cannot handle.
 *
 *   npm install --no-save acorn
 *   node tools/check-compat.js            # checks dashboards/*.html
 *   node tools/check-compat.js some.html  # checks the given files
 *
 * Checks:
 *   1. Every inline <script> parses as ECMAScript 5 (acorn, ecmaVersion 5).
 *   2. No ES2015+ built-ins that ES5 syntax checks miss (fetch, Promise, Object.assign, ...).
 *   3. CSS: no `display: grid`, no custom properties (--x / var()), no `gap`.
 *   4. No external scripts, stylesheets or fonts (the files must stay self-contained).
 *   5. Nothing that looks like a hard-coded Home Assistant token (JWT).
 */
'use strict';

var fs = require('fs');
var path = require('path');

var acorn;
try {
  acorn = require('acorn');
} catch (e) {
  console.error('acorn is missing. Run: npm install --no-save acorn');
  process.exit(2);
}

var root = path.join(__dirname, '..');
var files = process.argv.slice(2);
if (!files.length) {
  var dir = path.join(root, 'dashboards');
  files = fs.readdirSync(dir)
    .filter(function (f) { return /\.html$/.test(f); })
    .map(function (f) { return path.join(dir, f); });
}

// Built-ins that parse fine as ES5 but do not exist in old engines.
var BANNED_APIS = [
  /\bfetch\s*\(/, /\bPromise\b/, /\bObject\.assign\b/, /\bArray\.from\b/, /\bObject\.entries\b/,
  /\.includes\s*\(/, /\.startsWith\s*\(/, /\.endsWith\s*\(/, /\.padStart\s*\(/, /\.padEnd\s*\(/,
  /\.closest\s*\(/, /\.find(Index)?\s*\(/, /\bNodeList\.prototype\.forEach\b/, /\.classList\b/,
  /\bnew\s+(Map|Set|WeakMap|Symbol)\b/, /\brequestIdleCallback\b/
];

var CSS_RULES = [
  { re: /display\s*:\s*(inline-)?grid/i, msg: 'CSS Grid is not allowed (use flexbox)' },
  { re: /(^|[;{\s])--[a-z0-9-]+\s*:/i, msg: 'CSS custom properties are not allowed' },
  { re: /var\(\s*--/i, msg: 'CSS var() is not allowed' },
  { re: /(^|[;{\s])(row-|column-)?gap\s*:/i, msg: '`gap` is not allowed (use margins / padded cells)' }
];

var failures = 0;
function fail(file, msg) {
  failures++;
  console.error('  \u2717 ' + path.relative(root, file) + ': ' + msg);
}

function stripJsComments(src) {
  // Good enough for our own code: block comments and // line comments outside strings.
  return src
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:'"\\])\/\/.*$/gm, '$1');
}

files.forEach(function (file) {
  var html = fs.readFileSync(file, 'utf8');
  console.log('\u2022 ' + path.relative(root, file));

  // 1 + 2: inline scripts
  var scriptRe = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  var m;
  var scripts = 0;
  while ((m = scriptRe.exec(html))) {
    if (/\bsrc\s*=/.test(m[1])) { fail(file, 'external <script src> found'); continue; }
    scripts++;
    try {
      acorn.parse(m[2], { ecmaVersion: 5, sourceType: 'script' });
    } catch (e) {
      fail(file, 'not ES5 (' + e.message + ')');
    }
    var code = stripJsComments(m[2]);
    BANNED_APIS.forEach(function (re) {
      if (re.test(code)) { fail(file, 'uses ' + re + ', not available in old WebViews'); }
    });
  }
  if (!scripts) { fail(file, 'no inline <script> found'); }

  // 3: CSS
  var styleRe = /<style\b[^>]*>([\s\S]*?)<\/style>/gi;
  var css = '';
  while ((m = styleRe.exec(html))) { css += m[1].replace(/\/\*[\s\S]*?\*\//g, '') + '\n'; }
  CSS_RULES.forEach(function (r) { if (r.re.test(css)) { fail(file, r.msg); } });

  // 4: external resources
  if (/<link\b[^>]*rel\s*=\s*["']?stylesheet/i.test(html)) { fail(file, 'external stylesheet found'); }
  if (/@import|@font-face|url\(\s*["']?https?:/i.test(css)) { fail(file, 'external CSS resource found'); }

  // 5: tokens
  if (/eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/.test(html)) {
    fail(file, 'something that looks like a JWT / access token is hard-coded');
  }
});

if (failures) {
  console.error('\n' + failures + ' problem(s) found.');
  process.exit(1);
}
console.log('\nAll checks passed: ES5 only, flexbox only, self-contained, no tokens.');
