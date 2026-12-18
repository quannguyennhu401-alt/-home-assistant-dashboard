/*
 * smoke-test.js: loads both dashboards in jsdom against a mock Home Assistant API and
 * checks demo mode, first-run setup, bad token (401), entity auto-detection, HTML escaping,
 * service calls (toggle, debounced set_temperature, set_hvac_mode) and offline handling.
 *
 *   npm install --no-save jsdom
 *   node tools/smoke-test.js
 *
 * Takes about 15 s because it waits for one real 10 s poll to see the offline state.
 */
'use strict';
var http = require('http');
var fs = require('fs');
var path = require('path');
var JSDOM = require('jsdom').JSDOM;
var VirtualConsole = require('jsdom').VirtualConsole;

var repo = process.argv[2] || path.join(__dirname, '..');
var GOOD = 'good-token-0123456789abcdefghij';
var mode = 'ok';
var calls = [];
var states = [
  { entity_id: 'sensor.lr_temp', state: '27.4', attributes: { friendly_name: 'Living room', device_class: 'temperature', unit_of_measurement: '\u00b0C' } },
  { entity_id: 'sensor.lr_hum', state: '70', attributes: { friendly_name: 'LR humidity', device_class: 'humidity', unit_of_measurement: '%' } },
  { entity_id: 'sensor.battery', state: '80', attributes: { friendly_name: 'Battery', unit_of_measurement: '%' } },
  { entity_id: 'sensor.processor_use', state: '12', attributes: { friendly_name: 'Processor use', unit_of_measurement: '%' } },
  { entity_id: 'sensor.memory_use_percent', state: '45', attributes: { friendly_name: 'Memory use (percent)', unit_of_measurement: '%' } },
  { entity_id: 'sensor.disk_use_percent', state: '95', attributes: { friendly_name: 'Disk use (percent) /', unit_of_measurement: '%' } },
  { entity_id: 'sensor.last_boot', state: '2026-12-10T08:15:22.123456+00:00', attributes: { friendly_name: 'Last boot' } },
  { entity_id: 'sensor.load_1m', state: '0.5', attributes: {} },
  { entity_id: 'sensor.processor_temperature', state: '71', attributes: { unit_of_measurement: '\u00b0C', device_class: 'temperature' } },
  { entity_id: 'light.kitchen', state: 'off', attributes: { friendly_name: 'Kitchen <b>x</b>' } },
  { entity_id: 'switch.fan', state: 'on', attributes: { friendly_name: 'Fan' } },
  { entity_id: 'switch.hidden_one', state: 'on', attributes: { friendly_name: 'Hidden' } },
  { entity_id: 'camera.door', state: 'idle', attributes: { friendly_name: 'Door', entity_picture: '/api/camera_proxy/camera.door?token=abc' } },
  { entity_id: 'climate.ac', state: 'cool', attributes: { friendly_name: 'AC', temperature: 26, current_temperature: 28, target_temp_step: 1, min_temp: 16, max_temp: 30, hvac_modes: ['off', 'cool'] } }
];

var server = http.createServer(function (req, res) {
  var url = req.url.split('?')[0];
  if (url.indexOf('/local/') === 0) {
    var f = path.join(repo, 'dashboards', url.slice(7));
    if (!fs.existsSync(f)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': 'text/html' });
    return res.end(fs.readFileSync(f));
  }
  if (url.indexOf('/api/camera_proxy/') === 0) {
    res.writeHead(200, { 'Content-Type': 'image/png' }); return res.end(Buffer.alloc(10));
  }
  if (req.headers.authorization !== 'Bearer ' + GOOD) { res.writeHead(401); return res.end('401: Unauthorized'); }
  if (mode === 'down') { res.writeHead(502); return res.end('bad gateway'); }
  var body = '';
  req.on('data', function (c) { body += c; });
  req.on('end', function () {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    if (url === '/api/') { return res.end('{"message":"API running."}'); }
    if (url === '/api/config') { return res.end(JSON.stringify({ location_name: 'My Home', version: '2026.12.1', time_zone: 'Asia/Ho_Chi_Minh' })); }
    if (url === '/api/states') { return res.end(JSON.stringify(states)); }
    if (url.indexOf('/api/services/') === 0) { calls.push(url + ' ' + body); return res.end('[]'); }
    res.end('{}');
  });
});

function fetchPage(url) {
  return new Promise(function (resolve) {
    http.get(url.split('#')[0], function (r) { var d = ''; r.on('data', function (c) { d += c; }); r.on('end', function () { resolve(d); }); });
  });
}
function open(url) {
  return fetchPage(url).then(function (html) {
    var errors = [];
    var vc = new VirtualConsole();
    vc.on('jsdomError', function (e) { if (!/Could not load img|Not implemented: navigation/.test(e.message)) { errors.push(e.message); } });
    var dom = new JSDOM(html, { url: url, runScripts: 'dangerously', resources: 'usable', virtualConsole: vc, pretendToBeVisual: true });
    return { dom: dom, errors: errors, doc: dom.window.document };
  });
}
function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
var fails = 0;
function check(name, cond, extra) { console.log((cond ? 'PASS ' : 'FAIL ') + name + (cond ? '' : '  ' + (extra || ''))); if (!cond) { fails++; } }
function hidden(el) { return / hidden /.test(' ' + el.className + ' '); }

server.listen(0, function () {
  var base = 'http://127.0.0.1:' + server.address().port + '/local/';
  // 1. demo modes
  open(base + 'home.html?demo=1').then(function (t) {
    return wait(800).then(function () {
      var d = t.doc;
      check('home demo: app visible', !hidden(d.getElementById('app')));
      check('home demo: sensors rendered', /Living room/.test(d.getElementById('sensors').innerHTML));
      check('home demo: cpu temp excluded from home sensors', !/CPU temperature/.test(d.getElementById('sensors').innerHTML));
      check('home demo: battery % not treated as humidity', !/Phone battery/.test(d.getElementById('sensors').innerHTML));
      check('home demo: toggles rendered', d.querySelectorAll('[data-act=toggle]').length === 6);
      check('home demo: climate rendered', /Bedroom AC/.test(d.getElementById('climate').innerHTML));
      check('home demo: camera tabs (2 cams)', d.querySelectorAll('[data-act=cam]').length === 2);
      check('home demo: no JS errors', t.errors.length === 0, t.errors.join(' | '));
      t.dom.window.close();
    });
  }).then(function () {
    return open(base + 'terminal.html?demo=1').then(function (t) {
      return wait(800).then(function () {
        var d = t.doc;
        check('term demo: neofetch', /Home Assistant 2026\.12\.1/.test(d.getElementById('out-neo').textContent));
        check('term demo: uptime', /3 days, 4 hours, 12 mins/.test(d.getElementById('out-neo').textContent), d.getElementById('out-neo').textContent);
        check('term demo: 3 disks', (d.getElementById('out-sys').textContent.match(/\//g) || []).length >= 3, d.getElementById('out-sys').textContent);
        check('term demo: red disk >90%', /class="r"/.test(d.getElementById('out-sys').innerHTML));
        check('term demo: adguard', /48,2\d\d/.test(d.getElementById('out-adg').textContent), d.getElementById('out-adg').textContent);
        check('term demo: prompt host', /admin@homelab/.test(d.querySelector('.ps1-text').textContent));
        check('term demo: no JS errors', t.errors.length === 0, t.errors.join(' | '));
        console.log('---- terminal demo text ----\n' + d.getElementById('out-neo').textContent + '\n' + d.getElementById('out-sys').textContent + d.getElementById('out-adg').textContent + d.getElementById('out-ha').textContent);
        t.dom.window.close();
      });
    });
  }).then(function () {
    // 2. no token -> setup
    return open(base + 'home.html').then(function (t) {
      return wait(300).then(function () {
        check('home no token: setup shown', !hidden(t.doc.getElementById('setup')) && hidden(t.doc.getElementById('app')));
        t.dom.window.close();
      });
    });
  }).then(function () {
    // 3. bad token via hash -> setup with 401 message
    return open(base + 'home.html#token=bad-token-0123456789abcdefghij').then(function (t) {
      return wait(800).then(function () {
        check('bad token: setup shown', !hidden(t.doc.getElementById('setup')));
        check('bad token: 401 message', /401/.test(t.doc.getElementById('setup-msg').textContent), t.doc.getElementById('setup-msg').textContent);
        check('bad token: hash removed', t.dom.window.location.hash === '');
        t.dom.window.close();
      });
    });
  }).then(function () {
    // 4. good token: render, escape, hide, toggle, climate, offline
    return open(base + 'home.html#token=' + GOOD).then(function (t) {
      var d = t.doc;
      return wait(800).then(function () {
        check('good token: app shown', !hidden(d.getElementById('app')));
        check('good token: token stored', t.dom.window.localStorage.getItem('ha_tablet_dash.token') === GOOD);
        check('real: html escaped', /Kitchen &lt;b&gt;x&lt;\/b&gt;/.test(d.getElementById('toggles').innerHTML));
        check('real: system monitor excluded', !/processor/.test(d.getElementById('sensors').innerHTML));
        check('real: connection online', /online/.test(d.getElementById('conn-text').textContent));
        d.querySelector('[data-id="switch.fan"]').click();
        d.querySelector('[data-act=temp][data-dir="1"]').click();
        d.querySelector('[data-act=temp][data-dir="1"]').click();
        d.querySelector('[data-act=mode][data-mode="off"]').click();
        return wait(1500);
      }).then(function () {
        check('real: toggle call', calls.some(function (c) { return /switch\/toggle.*switch\.fan/.test(c); }), calls.join('\n'));
        check('real: debounced set_temperature 28', calls.filter(function (c) { return /set_temperature/.test(c); }).length === 1 && calls.some(function (c) { return /"temperature":28/.test(c); }), calls.join('\n'));
        check('real: set_hvac_mode', calls.some(function (c) { return /set_hvac_mode.*"off"/.test(c); }));
        mode = 'down';
        console.log('waiting for next poll (offline)...');
        return wait(11000);
      }).then(function () {
        check('offline: banner visible', !hidden(d.getElementById('banner')), d.getElementById('banner').textContent);
        check('offline: indicator', /offline/.test(d.getElementById('conn-text').textContent));
        check('offline: last data kept', /Living room/.test(d.getElementById('sensors').innerHTML));
        check('real: no JS errors', t.errors.length === 0, t.errors.join(' | '));
        mode = 'ok';
        t.dom.window.close();
      });
    });
  }).then(function () {
    // 5. terminal with real (old YAML-style) names, token shared through localStorage of same origin
    return open(base + 'terminal.html#token=' + GOOD).then(function (t) {
      return wait(800).then(function () {
        var d = t.doc;
        check('term real: host from location_name', /admin@my-home/.test(d.querySelector('.ps1-text').textContent));
        check('term real: yaml names detected', /12%/.test(d.getElementById('out-neo').textContent) && /45%/.test(d.getElementById('out-neo').textContent), d.getElementById('out-neo').textContent);
        check('term real: adguard missing message', /command not found/.test(d.getElementById('out-adg').textContent));
        check('term real: cpu temp yellow (71)', /class="y">71/.test(d.getElementById('out-neo').innerHTML));
        check('term real: no JS errors', t.errors.length === 0, t.errors.join(' | '));
        console.log('---- terminal real text ----\n' + d.getElementById('out-neo').textContent + '\n' + d.getElementById('out-sys').textContent);
        t.dom.window.close();
      });
    });
  }).then(function () {
    console.log(fails ? fails + ' FAILED' : 'ALL PASSED');
    server.close();
    process.exit(fails ? 1 : 0);
  }).catch(function (e) { console.error(e); process.exit(1); });
});
