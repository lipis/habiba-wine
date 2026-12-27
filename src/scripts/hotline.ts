import type { Color } from '../data/site';
import { draw, moves } from '../lib/dancers';
import { beep, chill, rave } from './sound';

const $ = <T extends Element = HTMLElement>(selector: string) =>
  document.querySelector<T>(selector)!;
const text = JSON.parse($('#text').textContent!) as {
  phone: string;
  wines: Record<string, { name: string; about: string; color: Color }>;
} & Record<'dial' | 'stop' | 'hello' | 'rave' | 'raveNote' | 'melted', string>;
const hero = $('#hero');
const number = $('#number');
const digits = [...number.querySelectorAll('b')];
const dial = $<HTMLButtonElement>('#dial');
const still = matchMedia('(prefers-reduced-motion: reduce)');
const drawings = moves.map(draw);

let typed = '';
let move = 0;
let robot: ReturnType<typeof setTimeout> | undefined;
let silence: (() => void) | undefined;

const say = (title: string, note: string) => {
  $('#screen strong').textContent = title;
  $('#screen span').textContent = note;
};

const dance = (to: number) => {
  move = to % moves.length;
  const drawing = drawings[move];
  for (const who of ['her', 'him'] as const)
    for (const part of ['lines', 'shape', 'cut', 'holes'] as const)
      $(`#${who} .${part}`).setAttribute('d', drawing[who][part]);
  $('#wine').setAttribute('d', drawing.wine);
};

const flash = (key: string) => {
  const button = $(`[data-key="${key}"]`);
  button.classList.add('down');
  setTimeout(() => button.classList.remove('down'), 140);
};

/** The wine on a key goes in the glass and on the screen. */
const pour = (key: string) => {
  const { name, about, color } = text.wines[key];
  hero.dataset.wine = color;
  say(name, about);
};

/** How many digits of the number the last keys got right. */
const right = () => {
  let n = Math.min(typed.length, text.phone.length);
  while (n && !text.phone.startsWith(typed.slice(-n))) n--;
  return n;
};

const ink = (n: number) =>
  digits.forEach((digit, i) => digit.classList.toggle('on', i < n));

const wash = () => {
  number.classList.remove('wet');
  void number.offsetWidth;
  ink(digits.length);
  number.classList.add('wet');
};

const hangUp = () => {
  clearTimeout(robot);
  silence?.();
  robot = silence = undefined;
  typed = '';
  ink(0);
  hero.classList.remove('rave');
  dial.textContent = text.dial;
};

const goodbye = () => {
  hangUp();
  dance(0);
  say('', text.hello);
};

const party = () => {
  hangUp();
  number.classList.remove('wet');
  ink(digits.length);
  hero.classList.add('rave');
  dial.textContent = text.stop;
  say(text.rave, text.raveNote);
  silence = rave(text.phone, (step, digit) => {
    if (still.matches) return;
    if (step % 4 === 0) dance(move + 1);
    if (digit) flash(digit);
  });
};

const press = (key: string) => {
  if (key === '#') return silence ? goodbye() : party();
  beep(key);
  if (!silence || still.matches) flash(key);
  if (key === '*') {
    if (silence) chill();
    else hangUp();
    say('', text.melted);
    return wash();
  }
  pour(key);
  // At the party, the keys play along.
  if (silence) return;
  number.classList.remove('wet');
  typed = (typed + key).slice(-text.phone.length);
  const n = right();
  ink(n);
  if (!still.matches) dance(move ? 0 : 1);
  if (n === text.phone.length) robot = setTimeout(party, 500);
};

const auto = (i = 0) => {
  press(text.phone[i]);
  if (i + 1 < text.phone.length) robot = setTimeout(auto, 330, i + 1);
};

for (const button of document.querySelectorAll<HTMLElement>('[data-key]'))
  button.addEventListener('click', () => {
    // Whoever takes over from the robot starts again.
    if (dial.textContent === text.stop && !silence) hangUp();
    press(button.dataset.key!);
  });

addEventListener('keydown', ({ key, metaKey, ctrlKey, altKey, repeat }) => {
  if (metaKey || ctrlKey || altKey || repeat) return;
  if (key.length === 1 && '0123456789*#'.includes(key))
    $(`[data-key="${key}"]`).click();
});

dial.addEventListener('click', () => {
  if (dial.textContent === text.stop) return goodbye();
  hangUp();
  dial.textContent = text.stop;
  // On a small phone, the dancers are above the button.
  hero.scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth' });
  auto();
});

number.addEventListener('animationend', ({ target }) => {
  if (target !== digits.at(-1)) return;
  number.classList.remove('wet');
  if (!silence) ink(0);
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden && dial.textContent === text.stop) goodbye();
});

const ice = $('#ice');
ice.addEventListener('click', () => {
  const wet = $('.bucket').classList.toggle('wet');
  ice.textContent = wet ? ice.dataset.dry! : ice.dataset.ice!;
});

for (const news of document.querySelectorAll<HTMLElement>('[data-until]'))
  news.hidden = Date.now() > Date.parse(`${news.dataset.until}T23:59:59+02:00`);
