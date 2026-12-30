/*
 * Układ stołu w pikselach gry. Czyste liczby, więc testy sprawdzają go dla wielu telefonów naraz.
 * Pion to główny ekran gry: wolne miejsce dzielimy między krupiera, odstępy i pas na dymek nad przyciskami.
 */
import { CARD_H, CARD_W } from '../art/cards.js';

const NO_SAFE = { top: 0, right: 0, bottom: 0, left: 0 };

export function tableLayout({ w, h, portrait, safe = NO_SAFE }) {
  return portrait ? upright(w, h, safe) : wide(w, h, safe);
}

function upright(w, h, safe) {
  const tight = h - safe.top - safe.bottom < 318;
  const rows = tight ? [28, 22] : [31, 25], floor = Math.round(safe.bottom * 0.7);
  const panelY = h - rows[0] - rows[1] - 17 - floor;
  // najmniejszy układ: 26 krupier, 14 do kart, karty, 12 odstępu, karty, 9 na sumę, 26 na dymek
  const extra = Math.max(0, panelY - safe.top - (26 + 14 + CARD_H + 12 + CARD_H + 9 + 26));
  const arcY = safe.top + 26 + Math.min(40, Math.round(extra * 0.38)), dealerY = arcY + 14;
  const playerY = dealerY + CARD_H + 12 + Math.min(16, Math.round(extra * 0.12));
  const cx = Math.round(w / 2), talk = Math.min(120, w - 78 - 8 - 16), tallest = talk < 86 ? 56 : 46; // cztery albo trzy wiersze
  return {
    portrait: true, tight, cx, arcY, sag: 13, panelY, rows, floor, dealerY, playerY,
    dealerTop: Math.max(safe.top + 1, arcY - 49),
    hud: [4, safe.top + 4], icons: [w - 4, safe.top + 4],
    // przy ciasnym ekranie świece stoją niżej, żeby licznik monet ich nie zasłaniał
    shuffler: [w - 46, Math.max(arcY + 4, safe.top + 39)], candles: [[6, Math.max(arcY - 12, safe.top + 34)]],
    stack: [9, Math.max(dealerY + 41, safe.top + 34 + 40)], ticket: [7, playerY + 26],
    joker: [25, panelY - (tight ? 23 : 27)], jokerFrom: [-76, 14],
    bubble: { x: 78, bottom: panelY - 4, width: talk, tail: 'left' },
    fan: { width: w - 8, limit: 118, step: 24 }, badges: 'below',
    // suma ręki gracza leży pod kartami, a gdy najwyższy dymek by ją zasłonił, to obok nich
    side: tight || panelY - 4 - tallest < playerY + CARD_H + 5,
    content: Math.min(w, 260),
  };
}

function wide(w, h, safe) {
  const floor = Math.round(safe.bottom * 0.5), panelY = h - 46 - floor;
  // najmniejszy układ: 24 krupier, 10 do kart, karty, 5 odstępu, karty, 3 do panelu
  const extra = Math.max(0, panelY - safe.top - (24 + 10 + CARD_H + 5 + CARD_H + 3));
  const arcY = safe.top + 24 + Math.min(26, Math.round(extra * 0.5)), dealerY = arcY + 10 + Math.min(4, Math.round(extra * 0.1));
  const playerY = panelY - CARD_H - 3 - Math.min(8, Math.round(extra * 0.15)), cx = Math.round(w / 2);
  const side = Math.max(safe.left, 0), jx = side + Math.min(76, Math.round(w * 0.17));
  return {
    portrait: false, tight: h < 226, cx, arcY, sag: 20, panelY, rows: [31, 0], floor, dealerY, playerY,
    dealerTop: Math.max(safe.top + 1, arcY - 49),
    hud: [side + 4, safe.top + 4], icons: [w - 4 - safe.right, safe.top + 4],
    shuffler: [Math.round(cx + w * 0.27), arcY + 9], candles: [[Math.round(cx - w * 0.2) - 28, arcY - 14], [Math.round(cx + w * 0.2), arcY - 14]],
    stack: [w - safe.right - 74, panelY - 30], ticket: [side + 5, safe.top + 29],
    joker: [jx, panelY - 26], jokerFrom: [-70, 12],
    bubble: { x: side + 10, bottom: panelY - 26 - 48, width: Math.min(140, cx - 70 - side - 26), tail: 'down', tailAt: Math.max(16, jx - side - 14) },
    fan: { width: Math.min(300, w - 170), limit: 130, step: 24 }, badges: 'side',
    side: true,
    content: w,
  };
}

/**
 * Rozstawia ręce gracza obok siebie. sizes: liczba kart w każdej, active: która teraz gra.
 * Zwraca [{ x, step, width }]; nieaktywne chowają się częściowo pod sąsiadem, gdy brakuje miejsca.
 */
export function spread(sizes, active, { cx, fan }) {
  if (sizes.length === 1) {
    const n = sizes[0], step = n < 2 ? 0 : Math.min(n === 2 ? fan.step : 20, Math.floor((fan.limit - CARD_W) / (n - 1))), width = CARD_W + step * Math.max(0, n - 1);
    return [{ x: Math.round(cx - width / 2), step, width }];
  }
  const gap = 4, share = Math.floor((fan.width - gap * (sizes.length - 1)) / sizes.length), last = sizes.length - 1;
  // im więcej rąk, tym ciaśniej: [największa szerokość aktywnej, odstęp kart w pozostałych]
  const [limit, tuck] = { 2: [share, 16], 3: [96, 8], 4: [80, 2] }[sizes.length];
  const big = (n) => Math.min(16, Math.floor((limit - CARD_W) / Math.max(1, n - 1)));
  const boxes = sizes.map((n, i) => {
    const step = n < 2 ? 0 : i === active ? big(n) : Math.min(tuck, big(n));
    return { step, width: CARD_W + step * Math.max(0, n - 1) };
  });
  // widoczna szerokość: aktywna i ostatnia ręka są całe, reszta dzieli się tym, co zostało
  const whole = (i) => i === active || i === last, need = boxes.reduce((sum, box, i) => sum + (whole(i) ? box.width : 0), 0);
  const others = sizes.length - new Set([active, last]).size, room = others ? Math.floor((fan.width - need - gap * last) / others) : 0;
  const shown = boxes.map((box, i) => (whole(i) ? box.width : Math.min(box.width, room)));
  let x = Math.round(cx - (shown.reduce((a, b) => a + b, 0) + gap * last) / 2);
  return boxes.map((box, i) => { const at = { ...box, x, shown: shown[i] }; x += shown[i] + gap; return at; });
}
