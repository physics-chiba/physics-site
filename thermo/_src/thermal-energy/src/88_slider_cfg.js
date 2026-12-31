/* ===== 88_slider_cfg.js =====  このページだけの、スライダーの決まり（書き方は 88_slider.js の先頭） */
window.SGS_CFG = {
  rules: [
    { m: '.vrow[data-k="sub"] input', t: function (r) {      /* 物質の名前（もとの目盛りの文字を使う） */
        var k = r.closest('.ogbox').querySelector('.cticks'); return k && k.children.length ? [].map.call(k.children, function (s, i) { return [i, s.className === 'w' ? '<b class="tw">' + s.textContent + '</b>' : s.textContent]; }) : null; }, u: '' },
    { m: '.tsl[data-k="u"] input', v: function (x) { return Math.round(x) + ' %'; }, u: '%' },      /* 温度（低い → 高い）：いちばん高い温度を 100 % とした割合 */
    { m: '.tsl[data-k="T"] input', v: function (x) { return Math.round(x) + ' K'; }, u: 'K' }
  ]
};
