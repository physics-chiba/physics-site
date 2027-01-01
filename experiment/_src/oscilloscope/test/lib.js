// テストの共通部品：計算で作った音を WAV にして、Chromium の「にせのマイク」に入れる
const fs = require('fs'), path = require('path'), os = require('os');
let pw; try { pw = require('playwright'); } catch (e) { pw = require('/opt/node-tools/node_modules/playwright'); }
const HTTP = process.argv.includes('http');   // http：公開ページと同じ入力の方式（AudioWorklet）で試す
let PAGE = 'file://' + path.resolve(__dirname, '../../../oscilloscope.html').split('\\').join('/').replace(/^([A-Za-z]:)/, '/$1');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'osc-'));
function wav(name, sec, f, sr = 48000) {
  const n = Math.round(sec * sr), b = Buffer.alloc(44 + n * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(32767 * f(i / sr, i)))), 44 + i * 2);
  const p = path.join(TMP, name + '.wav'); fs.writeFileSync(p, b); return p;
}
let srv; const serve = () => srv || (srv = new Promise(r => { const s = require('http').createServer((q, a) => { if (!/oscilloscope/.test(q.url)) { a.statusCode = 204; return a.end(); } a.setHeader('Content-Type', 'text/html; charset=utf-8'); a.end(fs.readFileSync(path.resolve(__dirname, '../../../oscilloscope.html'))); }); s.unref(); s.listen(0, '127.0.0.1', () => { PAGE = 'http://localhost:' + s.address().port + '/oscilloscope.html'; r(); }); }));
async function open(o) {
  if (HTTP) await serve();
  const args = ['--autoplay-policy=no-user-gesture-required']; if (o.wav) args.push('--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--use-file-for-fake-audio-capture=' + o.wav);
  const br = await pw.chromium.launch({ args: args.concat(o.args || []) }), cx = await br.newContext({ viewport: o.vp || { width: 1366, height: 768 }, deviceScaleFactor: o.dpr || 1, hasTouch: !!o.touch, acceptDownloads: true }), p = await cx.newPage(), err = [], req = [];
  p.on('pageerror', e => err.push(String(e))); p.on('console', m => { if (m.type() === 'error') err.push(m.text()); }); p.on('request', r => { if (!/^(file|blob|data):|localhost|gc\.zgo\.at/.test(r.url())) req.push(r.url()); });
  await cx.route(/gc\.zgo\.at/, r => r.fulfill({ body: '' }));   // アクセス解析はテストでは送らない
  if (o.init) await p.addInitScript(o.init); await p.goto(PAGE + (o.hash || '')); return { br, cx, p, err, req };
}
let ng = 0; const ok = (n, c, d) => { if (!c) ng++; console.log((c ? 'OK  ' : 'NG  ') + n + (d !== undefined ? '　' + d : '')); };
module.exports = { wav, open, ok, TMP, PAGE, end: () => { console.log(ng ? 'NG ' + ng + ' 件' : '全部 OK'); process.exitCode = ng ? 1 : 0; } };
