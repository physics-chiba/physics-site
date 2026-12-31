/* ===== 88_slider_cfg.js =====  このページだけの、スライダーの決まり（書き方は 88_slider.js の先頭） */
window.SGS_CFG = {
  rules: [      /* 初速度は √(n gR) の n。境目の n＝2 と 5 は色つき */
    { m: '#kSlider', t: [0.1, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) { return [n, n === 2 || n === 5 ? '<b class="key">√' + n + '</b>' : '√' + n]; }), u: 'gR', inc: 0.1, keep: /key/, pos: function (n) { return Math.sqrt(n); } }
  ]
};
