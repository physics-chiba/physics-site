/* ===== 88_slider_cfg.js =====  このページだけの、スライダーの決まり（書き方は 88_slider.js の先頭） */
window.SGS_CFG = {
  rules: [
    { m: '#sl-d', f: function (x) { return x / 1e6; }, u: 'mm' },      /* スライダーの中身は nm */
    { m: '#sl-t', f: function (x) { return x / 1000; }, u: 'μm' }
  ]
};
