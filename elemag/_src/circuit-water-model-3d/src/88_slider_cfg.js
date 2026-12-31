/* ===== 88_slider_cfg.js =====  このページだけの、スライダーの決まり（書き方は 88_slider.js の先頭） */
window.SGS_CFG = {
  hosts: '.editor .row',
  rules: [
    { m: '.editor input', u: function (r, n) { return (n.match(/\[(.+)\]/) || ['', ''])[1]; } },
    { m: '#sc-v,#sc-i,#sc-t', t: [[-2, '0.01'], [-1, '0.1'], [0, '1'], [1, '10'], [2, '100']], u: '', inc: 0.1 }      /* スライダーの中身は 10 の何乗か（10 倍ごとに同じ間隔） */
  ]
};
