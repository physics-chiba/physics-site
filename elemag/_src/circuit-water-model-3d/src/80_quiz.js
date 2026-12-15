/* 80_quiz.js  ── 練習問題（即時採点）と補足 */
(function (global) {
  'use strict';

  var QUESTIONS = [
    {
      q: '10Ωと20Ωの抵抗を電池に「直列」につなぎました。それぞれの抵抗を流れる電流の大きさは？',
      opts: [
        ['どちらも同じ大きさ', true],
        ['抵抗が大きい20Ωの方が大きい', false],
        ['抵抗が小さい10Ωの方が大きい', false]
      ],
      exp: '直列は水路が一本道なので、流れる水の量（電流）はどこでも同じです。プリセット②「直列」で立体図を見ると、水は一本の水路を同じ勢いで流れます。抵抗の大きい素子ほど落差（電圧降下）が大きくなります。'
    },
    {
      q: '10Ωと20Ωの抵抗を電池に「並列」につなぎました。それぞれの抵抗にかかる電圧は？',
      opts: [
        ['どちらも同じで、電源の電圧に等しい', true],
        ['抵抗が大きいほど大きい', false],
        ['電源電圧を2つで半分ずつに分ける', false]
      ],
      exp: '並列は同じ2つの高さ（上の水面と下の水面）の間に橋を2本かけた形です。どちらの橋も落差（電圧）は同じ＝電源電圧に等しくなります。プリセット③「並列」で、2本の水路の落差が同じことを確かめましょう。電流は抵抗が小さい方に多く流れます。'
    },
    {
      q: 'コンデンサーを抵抗と電池に直列につなぎ、十分に時間がたちました。回路に流れる電流は？',
      opts: [
        ['0 になる（流れなくなる）', true],
        ['一定の大きさで流れ続ける', false],
        ['だんだん増えていく', false]
      ],
      exp: 'コンデンサーは水をためるタンクです。たまるほど逆向きの高さ（電圧）ができ、電池の高さと等しくなると水は流れなくなります。だから定常状態では電流は 0。プリセット⑥「RC 充放電」で、電流がだんだん減って 0 に近づくようすを見られます。'
    }
  ];

  function build(container) {
    if (!container) return;
    container.innerHTML = '';
    QUESTIONS.forEach(function (item, qi) {
      var box = document.createElement('div'); box.className = 'q';
      var h = document.createElement('div'); h.className = 'qh';
      h.textContent = '問' + (qi + 1) + '　' + item.q; box.appendChild(h);
      var exp = document.createElement('div'); exp.className = 'exp'; exp.textContent = item.exp;
      var answered = false;
      item.opts.forEach(function (opt) {
        var b = document.createElement('button'); b.className = 'opt'; b.textContent = opt[0];
        b.addEventListener('click', function () {
          if (answered) return; answered = true;
          [].forEach.call(box.querySelectorAll('.opt'), function (o) { o.disabled = true; });
          if (opt[1]) { b.classList.add('correct'); }
          else {
            b.classList.add('wrong');
            [].forEach.call(box.querySelectorAll('.opt'), function (o, i) {
              if (item.opts[i][1]) o.classList.add('correct');
            });
          }
          exp.classList.add('show');
        });
        box.appendChild(b);
      });
      box.appendChild(exp);
      container.appendChild(box);
    });
  }

  var SUPPLEMENT =
    '<h3>この「水路モデル」で気をつけること</h3>' +
    '<p>水路モデルはとても便利ですが、たとえには限界があります。' +
    '実際の電子は水のように一方の端から順に届くのではなく、導線の中に最初からある電子が回路全体でほぼ同時に動きはじめます。' +
    'スイッチを入れると（光の速さに近い速さで）電場が伝わり、回路のあちこちの電流がほぼ一斉に流れ出します。' +
    '「上流の水が下流までかかって届く」イメージとは少しちがう点に注意しましょう。</p>' +
    '<h3>交流の実効値</h3>' +
    '<p>交流は電圧・電流が時間とともに +−に振れます。その「実効値」は、同じ電力を出す直流に置きかえたときの値で、' +
    '正弦波では最大値の 1/√2（約 0.71 倍）です。家庭用コンセントの「100V」も実効値です。' +
    'このシミュレーションの交流モードでは、瞬時値（動く水面）と実効値の両方を表示します。</p>' +
    '<h3>RLC の共振</h3>' +
    '<p>コイル（水車のような流れの慣性）とコンデンサー（タンク）を組み合わせると、' +
    '特定の周波数でいちばん大きな電流が流れる「共振」が起こります。共振周波数は ' +
    '<span style="font-family:monospace">f₀ = 1 / (2π√(LC))</span> で表されます。' +
    'ラジオの選局は、この共振を利用して聞きたい放送局の周波数だけを選び出しています。</p>';

  function fill() { var s = document.getElementById('supplement'); if (s) s.innerHTML = SUPPLEMENT; }

  global.Quiz = { build: build };
  global.Supplement = { fill: fill };
})(typeof window !== 'undefined' ? window : this);
