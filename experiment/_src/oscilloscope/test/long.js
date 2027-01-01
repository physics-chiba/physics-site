// node test/long.js [分] … 動かし続けて、エラー・止まり・メモリの増えを見る（はじめは 10 分）
const { wav, open, ok, end } = require('./lib.js'), S = Math.sin, M = +(process.argv[2] || 10);
(async () => {
  const o = await open({ wav: wav('l', 30, t => 0.2 * S(6.2832 * (300 + 100 * S(t)) * t)), args: ['--enable-precise-memory-info', '--js-flags=--expose-gc'] }), { p } = o, h = []; await p.click('#bMic'); const t0 = Date.now(); let i = 0, lost = 0;
  while (Date.now() - t0 < M * 60000) { await p.click(`[data-tab="${i % 2 + 1}"]`); if (i % 2) { await p.click('#bRec2'); await p.waitForFunction(() => A.frozen && A.total === 5 * A.fs, null, { timeout: 9000 }).catch(() => lost++); i++; continue; } const q = '#bFreeze'; if (await p.evaluate(() => A.frozen)) await p.click(q); await p.waitForTimeout(10000); const a = await p.evaluate(() => A.total); await p.waitForTimeout(500); if (await p.evaluate(a => A.total <= a || A.state !== 'on', a)) lost++; await p.click(q); await p.waitForTimeout(300); await p.click(q); h.push(await p.evaluate(() => { gc(); return Math.round(performance.memory.usedJSHeapSize / 1e5) / 10; })); i++; }
  ok(M + ' 分：止まり 0・エラー 0', !lost && !o.err.length, '止まり ' + lost + '　' + o.err.join()); ok('メモリが増え続けない', h[h.length - 1] < Math.max(...h.slice(0, 6)) + 5, 'MB: ' + h.filter((x, k) => k % 8 === 0).concat(h[h.length - 1]).join(' ')); await o.br.close(); end();
})();
