/* ===== 88_slider_cfg.js =====  このページだけの、スライダーの決まり（書き方は 88_slider.js の先頭） */
window.SGS_CFG = {
  fill: true,
  rules: [
    { m: '#stroStep', t: [[0, '1'], [1, '2'], [2, '5'], [3, '10'], [4, '20']], u: 'コマ', inc: 1, pos: function (i) { return [1, 2, 5, 10, 20][i]; } }
  ]
};
