/* 90_boot.js  ── 起動 */
(function (global) {
  'use strict';
  // プリセット名 → モード（3モード）
  var MODES = {
    dc: ['basic', 'series2', 'parallel2', 'combo', 'res3_1', 'res3_2', 'wheatstone', 'internal_r', 'bulb_series', 'bulb_parallel', 'diode', 'idealdiode'],
    cl: ['rc_series', 'rc', 'cap_series', 'cap_parallel', 'cap_combo', 'cap_reconnect1', 'res_cap', 'cap_dc', 'rl'],
    ac: ['ac_r', 'ac_c', 'ac_l', 'rlc_osc', 'rlc_series', 'rlc_parallel', 'ac_diode']
  };
  function modeOf(name) { for (var m in MODES) if (MODES[m].indexOf(name) >= 0) return m; return 'dc'; }
  function boot() {
    if (global.Graph) global.Graph.setup();
    global.UI.init();
    // 水流モデル図：クリックで拡大（ライトボックス）。画像ファイルが無ければ図ごと隠す。
    (function () {
      var img = document.getElementById('mizu-model-img'), lb = document.getElementById('lightbox'), lbi = document.getElementById('lightbox-img');
      if (!img) return;
      var fig = img.closest('figure');
      if (global.MIZU_IMG) img.src = global.MIZU_IMG;          // 単一HTMLに埋め込んだ画像（data URI）を使う
      else if (fig) fig.style.display = 'none';                 // 埋め込みが無ければ図ごと隠す
      img.addEventListener('error', function () { if (fig) fig.style.display = 'none'; });
      img.addEventListener('click', function () { if (lb && lbi) { lbi.src = img.src; lb.hidden = false; } });
      if (lb) lb.addEventListener('click', function () { lb.hidden = true; });
    })();
    // 検証用：全プリセットで共有URL（コンパクト表記）の往復とURL長を確認
    if (/roundtrip/.test(location.hash || '') && global.TEST && global.TEST.shareRoundTrip) {
      var all = MODES.dc.concat(MODES.cl).concat(MODES.ac);
      var lines = [], pass = 0, fail = 0;
      all.forEach(function (name) {
        global.TEST.mode(modeOf(name));
        global.TEST.preset(name);
        var r = global.TEST.shareRoundTrip();
        (r.ok ? pass++ : fail++);
        lines.push((r.ok ? 'PASS' : 'FAIL') + ' ' + name + ' : n=' + r.n + ' urlLen≈' + (r.len + 40));
      });
      var box = document.createElement('pre');
      box.style.cssText = 'position:fixed;inset:0;background:#fff;color:#111;font:13px monospace;padding:10px;z-index:99999;white-space:pre-wrap';
      box.textContent = 'ROUNDTRIP PASS ' + pass + ' / FAIL ' + fail + '\n' + lines.join('\n');
      document.body.appendChild(box);
      return;
    }
    // URL に #preset=名前 があればそれを表示（スクショ・検証用）
    var m = /preset=([a-z_0-9]+)/i.exec(location.hash || '');
    if (m && global.TEST) {
      global.TEST.mode(modeOf(m[1]));
      global.TEST.preset(m[1]);
      if (/sw=open/.test(location.hash) && global.TEST.openSwitch) global.TEST.openSwitch();
      var tsw = /[#&]tsw=(\d+)/.exec(location.hash); // 指定番号のスイッチを開閉（検証用）
      if (tsw && global.TEST.toggleSwitchByIndex) global.TEST.toggleSwitchByIndex(+tsw[1]);
      if (/hover=sw/.test(location.hash) && global.TEST.hoverSwitch) global.TEST.hoverSwitch();
      var sm = /sel=([A-Z]+)/.exec(location.hash);
      if (sm && global.TEST.selectFirst) global.TEST.selectFirst(sm[1]);
      var vm = /view=(-?[\d.]+)_(-?[\d.]+)/.exec(location.hash);
      if (vm && global.TEST.setView) global.TEST.setView(+vm[1], +vm[2]);
      if (/conv/.test(location.hash) && global.TEST.convert) global.TEST.convert();
      var rm = /[#&]rval=([\d.]+)/.exec(location.hash);
      if (rm && global.TEST.setFirstR) global.TEST.setFirstR(+rm[1]);
      var tm = /[#&]t=([\d.]+)/.exec(location.hash);
      if (tm && global.TEST.simTo) global.TEST.simTo(+tm[1]);
      var cm = /[#&]collapse=([IVPS]+)/.exec(location.hash); // 検証用：I-t/V-t/位相/合成を折りたたむ
      if (cm && global.TEST.setCollapse) { ['I', 'V', 'P', 'S'].forEach(function (k) { if (cm[1].indexOf(k) >= 0) global.TEST.setCollapse(k); }); }
      if (/colopen/.test(location.hash)) { var dt = document.querySelector('.pe-col'); if (dt) dt.open = true; }
      if (/sumfix/.test(location.hash) && global.TEST && global.TEST.sumFix) global.TEST.sumFix();
      if (/sumdebug/.test(location.hash) && global.TEST.sumDebug) {
        var bxd = document.createElement('pre'); bxd.style.cssText = 'position:fixed;inset:0;background:#fff;color:#111;font:16px monospace;padding:14px;z-index:99999;white-space:pre-wrap';
        bxd.textContent = global.TEST.sumDebug(); document.body.appendChild(bxd);
      }
      // 検証用：スイッチを3回オンオフしながら少しずつ進める（誘導キック対策の確認）
      if (/swcycle/.test(location.hash) && global.TEST.simTo && global.TEST.toggleFirstSwitch) {
        for (var c = 0; c < 3; c++) { global.TEST.simTo(0.4 * (c + 1)); global.TEST.toggleFirstSwitch(); }
        global.TEST.simTo(2.0);
      }
      // 検証用：全スイッチを切り替えて位相2へ（コンデンサーつなぎ替え）
      if (/phase2/.test(location.hash) && global.TEST.simTo && global.TEST.toggleAllSwitches) {
        global.TEST.simTo(0.6); global.TEST.toggleAllSwitches(); global.TEST.simTo(1.2);
      }
      // 検証用：放電中にスイッチを入れ替えても止まらないか（rc プリセット。SW0=上/閉→開, SW1=下/開→閉）
      if (/swtest/.test(location.hash) && global.TEST.dischargeSwitchTest) {
        var R = global.TEST.dischargeSwitchTest();
        var box = document.createElement('pre');
        box.style.cssText = 'position:fixed;inset:0;background:#fff;color:#111;font:14px monospace;padding:12px;z-index:99999;white-space:pre-wrap';
        box.textContent = R;
        document.body.appendChild(box);
      }
      // 検証用：回路図の編集でアニメが続く/止まる条件（続く＝スイッチ開閉・スライダー数値のみ）
      if (/animedit/.test(location.hash) && global.TEST.animEditTest) {
        var Ra = global.TEST.animEditTest();
        var box3 = document.createElement('pre');
        box3.style.cssText = 'position:fixed;inset:0;background:#fff;color:#111;font:14px monospace;padding:12px;z-index:99999;white-space:pre-wrap';
        box3.textContent = Ra;
        document.body.appendChild(box3);
      }
      // 検証用：放電で電流が負になるか＋符号の安定性（〜100パターン）
      if (/signtest/.test(location.hash) && global.TEST.signTest) {
        var Rs = global.TEST.signTest();
        var boxS = document.createElement('pre');
        boxS.style.cssText = 'position:fixed;inset:0;background:#fff;color:#111;font:14px monospace;padding:12px;z-index:99999;white-space:pre-wrap';
        boxS.textContent = Rs;
        document.body.appendChild(boxS);
      }
      // 検証用：各プリセットの自動時間スケール（充電/整定を約5秒で見せる）
      if (/tscale/.test(location.hash) && global.TEST.timeScale) {
        var tnames = ['rc', 'cap_series', 'cap_parallel', 'rc_series', 'res_cap', 'cap_switch', 'coil_discharge', 'ac_r', 'ac_c', 'ac_l', 'rlc_osc', 'rlc_series'];
        var tlines = [];
        tnames.forEach(function (n) { global.TEST.mode(modeOf(n)); global.TEST.preset(n); global.TEST.convert(); tlines.push(('　　' + n).slice(-14) + ' : timeScale=' + global.TEST.timeScale().toFixed(3)); });
        var boxT = document.createElement('pre');
        boxT.style.cssText = 'position:fixed;inset:0;background:#fff;color:#111;font:13px monospace;padding:12px;z-index:99999;white-space:pre-wrap';
        boxT.textContent = '=== 自動時間スケール（充電/整定 or 5周期を約5秒で見せる）===\n' + tlines.join('\n');
        document.body.appendChild(boxT);
      }
      // 検証用：整流ダイオード（IDEALDIODE）の順方向導通・逆方向遮断
      if (/[#&]idealdiode(?![\w])/.test(location.hash) && global.TEST.idealDiodeTest) {   // #preset=idealdiode（プリセット⑫のアドレス）では動かさない
        var Rid = global.TEST.idealDiodeTest();
        var boxId = document.createElement('pre');
        boxId.style.cssText = 'position:fixed;inset:0;background:#fff;color:#111;font:14px monospace;padding:12px;z-index:99999;white-space:pre-wrap';
        boxId.textContent = Rid;
        document.body.appendChild(boxId);
      }
      // 検証用：交流の物理（対称振動・直列同一電流・90°位相＝平均電力0）
      if (/accheck/.test(location.hash) && global.TEST.acCheck) {
        var Rac = global.TEST.acCheck();
        var boxAc = document.createElement('pre');
        boxAc.style.cssText = 'position:fixed;inset:0;background:#fff;color:#111;font:14px monospace;padding:12px;z-index:99999;white-space:pre-wrap';
        boxAc.textContent = '=== ' + (m ? m[1] : '') + ' 交流検証 ===\n' + Rac;
        document.body.appendChild(boxAc);
      }
      // 検証用：スイッチ開閉の記録→最初から→同時刻に自動再現
      if (/swreplay/.test(location.hash) && global.TEST.swReplayTest) {
        var Rsr = global.TEST.swReplayTest();
        var boxSr = document.createElement('pre');
        boxSr.style.cssText = 'position:fixed;inset:0;background:#fff;color:#111;font:14px monospace;padding:12px;z-index:99999;white-space:pre-wrap';
        boxSr.textContent = '=== ' + (m ? m[1] : '') + ' スイッチ再生検証 ===\n' + Rsr;
        document.body.appendChild(boxSr);
      }
      // 検証用：時間スクラブ（巻き戻し／早送り）で状態が復元されるか
      if (/scrubtest/.test(location.hash) && global.TEST.scrubTest) {
        var Rsc = global.TEST.scrubTest();
        var boxSc = document.createElement('pre');
        boxSc.style.cssText = 'position:fixed;inset:0;background:#fff;color:#111;font:14px monospace;padding:12px;z-index:99999;white-space:pre-wrap';
        boxSc.textContent = Rsc;
        document.body.appendChild(boxSc);
      }
      // 検証用：モード切替で3Dアニメが自動停止するか
      if (/modeswitch/.test(location.hash) && global.TEST.modeSwitchTest) {
        var Rm = global.TEST.modeSwitchTest();
        var box4 = document.createElement('pre');
        box4.style.cssText = 'position:fixed;inset:0;background:#fff;color:#111;font:14px monospace;padding:12px;z-index:99999;white-space:pre-wrap';
        box4.textContent = Rm;
        document.body.appendChild(box4);
      }
      // 検証用：コイル還流→再通電をアニメ中に行っても止まらないか（coil_discharge プリセット）
      if (/coiltest/.test(location.hash) && global.TEST.coilFlybackTest) {
        var Rc = global.TEST.coilFlybackTest();
        var box2 = document.createElement('pre');
        box2.style.cssText = 'position:fixed;inset:0;background:#fff;color:#111;font:14px monospace;padding:12px;z-index:99999;white-space:pre-wrap';
        box2.textContent = Rc;
        document.body.appendChild(box2);
      }
    }
  }
  // アドレス #dc・#cl・#ac で、そのタブを開いてシミュレーションの所へ（2026-12-13 千葉さん）。
  // コンテンツ一覧でタブを押したときと同じ動き（CWM_NAV.gotoTab：タブを開く→空ならそのタブの初期プリセット→本文の頭へ）。
  // #c=（共有回路）・#preset=（プリセット）はこの形に当てはまらないので、今までどおりそちらが優先される。
  var TAB_HASH = /^#(dc|cl|ac)$/i;
  function tabOfHash() { var t = TAB_HASH.exec(location.hash || ''); return t ? t[1].toLowerCase() : null; }
  function routeTab() {
    var id = tabOfHash(); if (!id) return false;
    if (global.CWM_NAV) global.CWM_NAV.gotoTab(id);
    else { var b = document.getElementById('tab-' + id); if (b && b.getAttribute('aria-selected') !== 'true') b.click(); }
    return true;
  }
  function routeOnLoad() {
    if (!tabOfHash()) return;
    try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (e) { }
    // ほかの起動処理（ヒーローなど DOMContentLoaded で動くもの）が終わってから
    setTimeout(function () {
      routeTab();
      var y = global.pageYOffset;
      // 画像・フォントの読みこみで高さが変わったら、もう一度本文の頭へ（その間にスクロールしていなければ）
      global.addEventListener('load', function () {
        if (Math.abs(global.pageYOffset - y) < 2 && global.CWM_NAV) global.scrollTo({ top: global.CWM_NAV.contentTop(), behavior: 'auto' });
      }, { once: true });
    }, 0);
  }
  global.addEventListener('hashchange', routeTab);
  function start() { boot(); routeOnLoad(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})(typeof window !== 'undefined' ? window : this);
