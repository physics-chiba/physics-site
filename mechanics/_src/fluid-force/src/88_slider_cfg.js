/* ===== 88_slider_cfg.js =====  このページだけの、スライダーの決まり（書き方は 88_slider.js の先頭） */
window.SGS_CFG = {
  rules: [
    { m: '.vrow[data-k="dens"] input,.vrow[data-k="liq"] input,.vrow[data-k="gas"] input', t: function (r) {      /* 物質の名前（もとの目盛りの文字を使う） */
        var k = r.closest('.liverow').querySelector('.cticks'); return k && k.children.length ? [].map.call(k.children, function (s, i) { return [i, s.className === 'w' ? '<b class="tw">' + s.textContent + '</b>' : s.textContent]; }) : null; }, u: '' },
    { m: '.tsl[data-k="h"] input', v: function (x, r) { return x.toFixed(+r.max < 5 ? 2 : 1) + ' m'; }, u: 'm' },
    { m: '.tsl[data-k="z"] input', v: function (x) { return x.toFixed(1) + ' km'; }, u: 'km' }
  ]
};
