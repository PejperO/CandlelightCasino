/* Ikony w prawym górnym rogu: dźwięk, muzyka, ustawienia, wyjście, ściąga, podpowiedzi i język. Wspólne dla wszystkich scen. */
import { small7 } from '../art/font.js';
import { hintSwitch, iconButton, plaque } from '../art/ui.js';
import { audio } from '../core/audio.js';
import { language, setLanguage, t } from '../i18n/index.js';

/** Pole do trafienia palcem jest większe niż rysunek: sięga krawędzi ekranu. */
const reach = (x, top, w, last = false) => [x - 1, top - 4, w + (last ? 5 : 2), 25];

/**
 * [right, top]: prawy górny róg na ikony. exit: co zrobić po wyjściu, exitLabel: jego opis, sheet: otwiera ściągę, fresh: ściągi nikt
 * jeszcze nie widział, toggle: włącza i wyłącza podpowiedzi, a hints mówi, czy są włączone, onLanguage: co po zmianie języka, typing: litery służą teraz do pisania, więc nie są skrótami.
 */
export function corner(s, ui, game, [right, top], { exit = null, exitLabel = t('ui.hallLabel'), sheet = null, fresh = false, toggle = null, hints = false, onLanguage = null, typing = false } = {}) {
  const { silent, tuned } = audio, keys = (letter) => ({ keys: typing ? [] : [letter] });
  let x = right - 19;
  s.blit(iconButton(!silent ? 'sound' : 'mute', ui.button('sound', reach(x, top, 19, true), t(!silent ? 'ui.soundOn' : 'ui.soundOff'), () => audio.toggle(), keys('m'))), x, top);
  x -= 21;
  s.blit(iconButton(tuned ? 'music' : 'hush', ui.button('music', reach(x, top, 19), t(tuned ? 'ui.musicOn' : 'ui.musicOff'), () => audio.toggleMusic(), keys('g'))), x, top);
  x -= 21;
  s.blit(iconButton('gear', ui.button('options', reach(x, top, 19), t('options.openLabel'), () => game.options.show(), keys(','))), x, top);
  if (exit) {
    x -= 21;
    s.blit(iconButton('exit', ui.button('exit', reach(x, top, 19), exitLabel, exit, { keys: ['escape'] })), x, top);
  }
  if (sheet) {
    x -= 21;
    const state = ui.button('sheet', reach(x, top, 19), t('sheet.openLabel'), sheet, keys('t'));
    s.blit(iconButton('sheet', { ...state, hot: state.hot || (fresh && game.time % 2.2 < 0.22) }), x, top);
  }
  if (toggle) {
    x -= 47;
    const state = ui.button('hints', reach(x, top, 45), t(hints ? 'hints.onLabel' : 'hints.offLabel'), toggle, keys('w'));
    s.blit(hintSwitch(hints, state), x, top);
  }
  if (onLanguage) {
    x -= 37;
    const now = language(), state = ui.button('language', reach(x, top, 35), t('ui.language'), () => { setLanguage(now === 'pl' ? 'en' : 'pl'); onLanguage(); }, keys('l'));
    s.blit(plaque(35, 19, { edge: state.hot ? 'g4' : 'g2' }), x, top);
    s.panel(x + (now === 'pl' ? 3 : 17), top + 3, 15, 13, 'r2', 1);
    for (const [i, code] of ['pl', 'en'].entries()) small7.center(s, code.toUpperCase(), x + 10.5 + i * 14, top + 6, now === code ? 'g5' : 'n5');
  }
}
