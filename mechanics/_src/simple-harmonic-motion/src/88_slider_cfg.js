/* ===== 88_slider_cfg.js =====  このページだけの、スライダーの決まり（書き方は 88_slider.js の先頭） */
window.SGS_CFG = {
  rules: [
    { m: '.s8lab_A input', t: function () { return M2S8.As.map(function (v, i) { return [i, v.toFixed(2)]; }); }, u: 'm' },
    { m: '.s8lab_m input', t: function () { return M2S8.ms.map(function (v, i) { return [i, v.toFixed(2)]; }); }, u: 'kg', pos: function (i) { return M2S8.ms[i]; } },
    { m: /^物体の密度/, u: '×10³ kg/m³' }
  ]
};
