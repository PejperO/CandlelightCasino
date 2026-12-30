/* Układ stołu w pikselach gry. Czyste liczby, więc testy sprawdzają go dla wielu ekranów naraz. */
import { CARD_H, CARD_W } from '../art/cards.js';

const NO_SAFE = { top: 0, right: 0, bottom: 0, left: 0 };

/** Wspólne miejsca przy każdym stole: krupier, karty, świece, portfel, Bolec z dymkiem i panel. */
export function tableLayout({ w, h, safe = NO_SAFE }) {
  const floor = Math.round(safe.bottom * 0.5), panelY = h - 46 - floor;
  // najmniejszy układ: 24 krupier, 10 do kart, karty, 5 odstępu, karty, 3 do panelu
  const extra = Math.max(0, panelY - safe.top - (24 + 10 + CARD_H + 5 + CARD_H + 3));
  const arcY = safe.top + 24 + Math.min(26, Math.round(extra * 0.5)), dealerY = arcY + 10 + Math.min(4, Math.round(extra * 0.1));
  const playerY = panelY - CARD_H - 3 - Math.min(8, Math.round(extra * 0.15)), cx = Math.round(w / 2);
  const side = Math.max(safe.left, 0), jx = side + Math.min(76, Math.round(w * 0.17));
  return {
    tight: h < 226, cx, arcY, sag: 20, panelY, row: 31, floor, dealerY, playerY,
    dealerTop: Math.max(safe.top + 1, arcY - 49),
    hud: [side + 4, safe.top + 4], icons: [w - 4 - safe.right, safe.top + 4],
    shuffler: [Math.round(cx + w * 0.27), arcY + 9], candles: [[Math.round(cx - w * 0.2) - 28, arcY + 1], [Math.round(cx + w * 0.2) - 4, arcY + 1]],
    stack: [w - safe.right - 74, panelY - 30], ticket: [side + 5, safe.top + 29],
    joker: [jx, panelY - 26], jokerFrom: [-70, 12],
    bubble: { x: side + 10, bottom: panelY - 26 - 48, width: Math.min(140, cx - 70 - side - 26), tail: 'down', tailAt: Math.max(16, jx - side - 14) },
    fan: { width: Math.min(300, w - 170), limit: 130, step: 24 }, content: w,
  };
}

/** Stół, przy którym lewa strona należy do Bolca i tablicy, a gra dzieje się od left do right. mid: środek gry. */
export function wideLayout(screen) {
  const at = tableLayout(screen), { w, safe = NO_SAFE } = screen, left = at.bubble.x + at.bubble.width + 20, right = w - safe.right - 6;
  return {
    ...at, sag: 6, seam: false, left, right, mid: Math.round((left + right) / 2), top: at.arcY + 14, side: [at.hud[0] + 4, left - 8],
    shuffler: [Math.round(w * 0.135), at.arcY + 6], candles: [[Math.round(w * 0.25), at.arcY - 4], [Math.round(w * 0.78), at.arcY - 3]],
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
