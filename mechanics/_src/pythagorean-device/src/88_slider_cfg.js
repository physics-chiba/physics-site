/* ===== 88_slider_cfg.js =====  このページだけの、スライダーの決まり（書き方は 88_slider.js の先頭） */
window.SGS_CFG = {
  rules: [
    { m: '.pdzoom input', t: [[-100, '1/4'], [0, '1'], [100, '4']], u: '倍', v: function (x) { return Math.pow(4, x / 100).toFixed(2) + ' 倍'; } }
  ]
};
