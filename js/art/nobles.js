/*
 * Goście z wieży: korony, gronostaje i ktoś, kto woli zostać nieznany. Zbudowani tak samo jak ci z sali (art/patrons.js),
 * tylko materiał droższy, a w ręku zawsze puchar zamiast kufla.
 */
const MID = 18;

/** tools: wspólne kształty z art/patrons.js. */
export function nobles({ shoulders, face, beard, nape, mirror }) {
  /** Gronostaj: jasne futro w czarne ogonki. points: obrys. */
  const ermine = (s, points, spots) => { s.poly(points, 'i2').poly(points.map(([x, y]) => [x - 0.6, y - 1.6]), 'i3'); for (const [x, y] of spots) s.rect(x, y, 1, 2, 'n1'); return s; };
  const TAILS = [[10, 36], [14, 34], [18, 37], [22, 34], [26, 36], [12, 39], [16, 40], [21, 40], [25, 39]];
  const hem = (s, y, h, tone, light) => { s.rect(7, y, 23, h, tone).rect(7, y, 23, 1, light); return s; };
  return {
    /** Król: czerwony płaszcz z gronostajem, ciemna broda i korona wyższa niż dług. */
    king: {
      cloth: ['r1', 'r2', 'r4'],
      body(s) { shoulders(s, ['r1', 'r2', 'r4'], 1).rect(16, 41, 5, 18, 'g1').rect(17, 41, 3, 18, 'g3'); ermine(s, [[7, 38], [12, 31], [24, 31], [29, 38], [24, 43], [18, 45], [12, 43]], TAILS); s.rect(16, 43, 5, 5, 'g2').rect(16, 43, 4, 4, 'g4').rect(17, 44, 2, 2, 'r4'); },
      cape(s) { shoulders(s, ['r1', 'r2', 'r4'], 1); ermine(s, [[6, 40], [12, 31], [24, 31], [30, 40], [25, 44], [11, 44]], [...TAILS, [9, 41], [19, 42], [27, 41]]); hem(s, 55, 4, 'i2', 'i3'); for (let x = 9; x < 29; x += 4) s.rect(x, 56, 1, 2, 'n1'); },
      front(s, dead) { face(s, dead); beard(s, [[11, 25], [14, 27], [18, 26], [22, 27], [25, 25], [24, 32], [20, 36], [16, 36], [12, 32]], ['w0', 'w1', 'w3'], dead); },
      rear(s, dead) { nape(s, dead, ['w0', 'w1']); beard(s, [[11, 19], [25, 19], [26, 31], [22, 34], [14, 34], [10, 31]], ['w0', 'w1', 'w3'], dead); },
      hat(s) {
        s.ellipse(MID, 9, 8, 5, 'r2').ellipse(MID - 2, 8, 5, 3, 'r3').rect(17, 1, 3, 3, 'g4').rect(18, 0, 1, 5, 'g5');
        for (const x of [9, 14, 21, 26]) s.poly([[x - 1, 14], [x + 1, 5], [x + 3, 14]], 'g3').set(x + 1, 5, 'g5').set(x + 1, 6, 'g5');
        s.rect(9, 13, 19, 5, 'g3').rect(9, 13, 19, 1, 'g5').rect(9, 17, 19, 1, 'g1');
        for (const [x, c] of [[11, 'r4'], [15, 'b4'], [18, 'e4'], [21, 'b4'], [25, 'r4']]) s.rect(x, 15, 2, 1, c);
      },
    },
    /** Królowa: fiolet, kołnierz z koronki rozłożony jak paw i mała korona we włosach. */
    queen: {
      cloth: ['n2', 'n4', 'n5'],
      body(s) { shoulders(s, ['n2', 'n4', 'n5'], -1).poly([[13, 32], [23, 32], [20, 40], [16, 40]], 'n1').rect(17, 40, 3, 19, 'g2').rect(17, 40, 1, 19, 'g4'); for (const [x, y] of [[13, 33], [15, 36], [18, 38], [21, 36], [23, 33]]) s.set(x, y, 'i4').set(x, y + 1, 'i2'); s.rect(17, 40, 3, 3, 'r3').set(17, 40, 'r5'); },
      cape(s) { shoulders(s, ['n2', 'n4', 'n5'], -1); for (let y = 38; y < 50; y += 3) s.line(15, y, 21, y + 2, 'g4').line(21, y, 15, y + 2, 'g2'); hem(s, 56, 3, 'g2', 'g4'); for (const [x, y] of [[11, 44], [25, 47], [12, 52], [24, 53]]) s.set(x, y, 'g4').set(x - 1, y, 'g2').set(x + 1, y, 'g2').set(x, y - 1, 'g2').set(x, y + 1, 'g2'); },
      front(s, dead) { fan(s); s.ellipse(MID, 20, 8, 8, 'g1').ellipse(MID - 1, 19, 6.6, 6.6, 'g2'); face(s, dead); },
      rear(s, dead) { nape(s, dead, ['g1', 'g2']); beard(s, [[11, 17], [25, 17], [26, 26], [23, 31], [18, 33], [13, 31], [10, 26]], ['g1', 'g2', 'g3'], dead); fan(s, true); },
      hat(s) { s.ellipse(MID, 12, 7, 4.4, 'g1').ellipse(MID - 1, 11, 5, 3, 'g2').rect(11, 12, 15, 3, 'g3').rect(11, 12, 15, 1, 'g5'); for (const [x, tall] of [[12, 3], [15, 4], [18, 7], [21, 4], [24, 3]]) s.rect(x, 12 - tall, 1, tall, 'g4').set(x, 11 - tall, x === 18 ? 'r5' : 'i4'); },
    },
    /** Sułtan: zieleń, złoty pas i turban z rubinem. */
    sultan: {
      cloth: ['e0', 'e2', 'e4'],
      body(s) { shoulders(s, ['e0', 'e2', 'e4'], 1).poly([[12, 33], [18, 45], [24, 33], [21, 32], [15, 32]], 'i2').rect(8, 46, 21, 4, 'g2').rect(8, 46, 21, 1, 'g4').rect(16, 45, 5, 6, 'g3').rect(17, 46, 3, 3, 'r3').set(17, 46, 'r5').line(12, 33, 18, 45, 'g3').line(24, 33, 18, 45, 'g2'); },
      cape(s) { shoulders(s, ['e0', 'e2', 'e4'], 1); hem(s, 54, 4, 'g2', 'g4'); s.line(18, 36, 18, 53, 'g2'); for (const y of [38, 44, 50]) s.rect(16, y, 5, 1, 'g4').rect(18, y - 1, 1, 3, 'g5'); s.line(9, 38, 9, 53, 'g2').line(27, 38, 27, 53, 'g1'); },
      front(s, dead) { face(s, dead); beard(s, [[11, 25], [14, 27], [18, 26], [22, 27], [25, 25], [23, 33], [18, 39], [13, 33]], ['n0', 'n1', 'n3'], dead); },
      rear(s, dead) { nape(s, dead, ['n1', 'n2']); },
      hat(s, front) {
        s.ellipse(MID, 10, 11.5, 8, 'i1').ellipse(MID - 1, 9.4, 10.4, 7, 'i3').ellipse(MID - 3, 7, 6, 3.6, 'i4');
        for (const [a, b] of [[7, 13], [10, 9]]) s.line(a, b + 3, 28 - (a - 7), b - 5, 'i1').line(a, b + 4, 28 - (a - 7), b - 4, 'i2');
        s.rect(9, 15, 19, 3, 'i2').rect(9, 15, 19, 1, 'i4').rect(9, 17, 19, 1, 'i0');
        if (front) s.ellipse(MID, 11, 2.8, 3.2, 'g3').ellipse(MID, 11, 1.6, 2, 'r4').set(17, 10, 'r5').poly([[17, 8], [16, 1], [18, -1], [21, 2], [19, 8]], 'e3').line(18, 1, 18, 8, 'e5');
      },
    },
    /** Doża: złoty brokat i czapka z rogiem, której nikt poza nim nie rozumie. */
    doge: {
      cloth: ['w3', 'g1', 'g3'],
      body(s) { shoulders(s, ['w3', 'g1', 'g3'], 1); brocade(s); ermine(s, [[8, 37], [12, 31], [24, 31], [28, 37], [23, 41], [13, 41]], TAILS.slice(0, 7)); for (let y = 43; y < 58; y += 4) s.rect(17, y, 2, 2, 'g5').set(18, y + 1, 'g2'); },
      cape(s) { shoulders(s, ['w3', 'g1', 'g3'], 1); brocade(s); ermine(s, [[7, 39], [12, 31], [24, 31], [29, 39], [24, 43], [12, 43]], TAILS); hem(s, 57, 2, 'g2', 'g4'); },
      front(s, dead) { face(s, dead); beard(s, [[12, 26], [15, 27], [18, 27], [21, 27], [24, 26], [21, 32], [18, 35], [15, 32]], ['i1', 'i2', 'i4'], dead); },
      rear(s, dead) { nape(s, dead, ['i1', 'i2']); },
      hat(s) { s.poly([[9, 17], [27, 17], [29, 7], [26, 1], [22, 4], [17, 7], [12, 9]], 'r2').poly([[10, 16], [17, 16], [20, 6], [14, 9]], 'r3').line(26, 2, 28, 8, 'r4').rect(9, 14, 20, 4, 'g3').rect(9, 14, 20, 1, 'g5').rect(9, 17, 20, 1, 'g1'); for (const x of [12, 17, 22, 26]) s.rect(x, 15, 2, 2, 'i4').set(x + 1, 16, 'i2'); },
    },
    /** Paladyn: złocona zbroja, błękitny płaszcz i hełm ze skrzydłami. */
    paladin: {
      cloth: ['n3', 'n4', 'i2'],
      body(s) { shoulders(s, ['n3', 'n4', 'i2'], 1).rect(17, 34, 3, 16, 'g3').rect(17, 34, 1, 16, 'g5').rect(8, 49, 21, 3, 'g2').rect(8, 49, 21, 1, 'g4').poly([[9, 52], [27, 52], [29, 59], [7, 59]], 'b2').line(18, 52, 18, 58, 'b1'); plates(s); s.poly([[14, 38], [22, 38], [18, 46]], 'g3').poly([[15, 38], [18, 38], [18, 44]], 'g5'); },
      cape(s) { shoulders(s, ['b1', 'b2', 'b4'], 1); plates(s); hem(s, 56, 3, 'g2', 'g4'); s.rect(17, 40, 3, 13, 'g3').rect(13, 44, 11, 3, 'g3').rect(17, 40, 1, 13, 'g5').rect(13, 44, 11, 1, 'g5'); },
      front(s, dead) { face(s, dead); },
      rear(s, dead) { nape(s, dead, ['n3', 'n4']); },
      hat(s, front) {
        const wing = [[10, 17], [5, 12], [2, 3], [7, 7], [11, 11]], shine = [[10, 14], [6, 10], [4, 5], [8, 9]];
        s.poly(wing, 'g2').poly(mirror(wing), 'g1').poly(shine, 'g5').poly(mirror(shine), 'g4');
        s.ellipse(MID, 15, 8.6, 9, 'n4').ellipse(MID - 2, 13, 5.4, 6.4, 'n5').ellipse(MID - 3, 11, 2.6, 3.4, 'i3').rect(17, 5, 3, 12, 'g3').rect(17, 5, 1, 12, 'g5');
        if (front) s.rect(11, 20, 15, 5, 'n0').rect(10, 18, 17, 2, 'g3').rect(10, 18, 17, 1, 'g5').rect(17, 20, 2, 6, 'g3').rect(11, 25, 6, 5, 'n4').rect(20, 25, 6, 5, 'n3').rect(11, 25, 6, 1, 'i2');
        else s.ellipse(MID, 22, 8, 8, 'n4').ellipse(MID - 2, 21, 5, 6, 'n5').rect(17, 14, 3, 16, 'g3').rect(17, 14, 1, 16, 'g5').rect(10, 27, 17, 2, 'g2');
      },
    },
    /** Ktoś w masce: czarna peleryna na złotej podszewce, trójgraniasty kapelusz i biała maska. */
    masque: {
      cloth: ['n0', 'n1', 'n3'],
      body(s) { shoulders(s, ['n0', 'n1', 'n3'], 1).poly([[14, 32], [22, 32], [20, 42], [18, 46], [16, 42]], 'i2').poly([[15, 32], [18, 32], [18, 42]], 'i4').line(12, 34, 9, 58, 'g2').line(24, 34, 27, 58, 'g1').rect(16, 32, 5, 2, 'r3').set(18, 34, 'r4'); },
      cape(s) { shoulders(s, ['n0', 'n1', 'n3'], 1).line(18, 38, 18, 58, 'n3').rect(12, 32, 13, 2, 'g2').rect(12, 32, 13, 1, 'g4').line(8, 40, 7, 58, 'g2').line(28, 40, 29, 58, 'g1'); },
      front(s, dead) {
        face(s, dead);
        if (dead) return;
        s.poly([[12, 18], [24, 18], [25, 23], [22, 28], [18, 30], [14, 28], [11, 23]], 'i2').poly([[12, 18], [19, 18], [18, 28], [14, 27], [12, 23]], 'i4');
        for (const x of [14, 20]) s.rect(x, 21, 3, 3, 'n0');
        s.line(18, 22, 18, 26, 'i1').rect(16, 28, 5, 1, 'r3').set(13, 25, 'g4').set(23, 25, 'g3').set(18, 19, 'g4').set(17, 18, 'g3').set(19, 18, 'g3');
      },
      rear(s, dead) { nape(s, dead, ['i0', 'i1']); s.rect(16, 29, 5, 3, 'r2').rect(17, 27, 3, 7, 'r3'); },
      hat(s) { s.poly([[4, 13], [12, 6], [18, 4], [24, 6], [32, 13], [25, 17], [18, 18], [11, 17]], 'n1').poly([[6, 13], [13, 8], [18, 6], [20, 10], [12, 15]], 'n3').line(4, 13, 11, 17, 'g3').line(11, 17, 25, 17, 'g4').line(25, 17, 32, 13, 'g2').line(12, 6, 24, 6, 'n4').poly([[23, 13], [28, 4], [33, 1], [32, 7], [26, 14]], 'r3').line(25, 12, 32, 2, 'r5'); },
    },
  };

  /** Kołnierz z koronki, rozłożony za głową. */
  function fan(s, back = false) {
    for (let y = 14; y < 35; y++) for (let x = 3; x < 34; x++) {
      const d = Math.hypot(x - MID, (y - 31) * 1.05), spoke = Math.abs(Math.sin(Math.atan2(y - 31, x - MID) * 9));
      if (y < 33 && d < 15.5 && (d > 9.5 || back) && (!back || (y > 25 && d > 5))) s.set(x, y, d > 14.2 ? 'i4' : spoke > 0.5 ? 'i3' : 'i1');
    }
  }
  function brocade(s) { for (let y = 40; y < 58; y++) for (let x = 7; x < 30; x++) if (s.get(x, y) && ((x + y) % 8 === 0 || (x - y + 64) % 8 === 0)) s.set(x, y, (x + y) % 8 === 0 && (x - y + 64) % 8 === 0 ? 'g5' : 'g2'); }
  /** Naramienniki. */
  function plates(s) { for (const [x, light] of [[9, 'i3'], [27, 'n5']]) s.ellipse(x, 36, 5, 4.4, 'n4').ellipse(x - 1, 35, 3.4, 2.6, light).rect(x - 4, 39, 9, 1, 'g3'); }
}
