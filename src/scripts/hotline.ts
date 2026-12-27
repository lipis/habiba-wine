import { figure, moves } from '../lib/dancers';
import { beat, beep, rave } from './sound';

const $ = <T extends Element = HTMLElement>(selector: string) =>
  document.querySelector<T>(selector)!;
const text = JSON.parse($('#text').textContent!) as {
  phone: string;
  wines: [string, string, string][];
} & Record<'dial' | 'stop' | 'hello' | 'rave' | 'raveNote' | 'melted', string>;
const hero = $('#hero');
const digits = [...$('#number').querySelectorAll('b')];
const dial = $<HTMLButtonElement>('#dial');
const still = matchMedia('(prefers-reduced-motion: reduce)');

let typed = '';
let move = 0;
let dance: ReturnType<typeof setInterval> | undefined;
let robot: ReturnType<typeof setTimeout> | undefined;
let silence: (() => void) | undefined;

const say = (title: string, note: string) => {
  $('#screen strong').textContent = title;
  $('#screen span').textContent = note;
};

const pose = (n: number) => {
  move = n % moves.length;
  for (const who of ['her', 'him'] as const) {
    const parts = figure(moves[move][who], who, who === 'her' ? 185 : 385);
    for (const [name, d] of Object.entries(parts))
      $(`#${who} .${name}`).setAttribute('d', d);
  }
};

/** How many digits of the number the last keys got right. */
const right = () => {
  let n = Math.min(typed.length, text.phone.length);
  while (n && !text.phone.startsWith(typed.slice(-n))) n--;
  return n;
};

const ink = (n: number) =>
  digits.forEach((digit, i) => digit.classList.toggle('on', i < n));

const hangUp = () => {
  clearTimeout(robot);
  clearInterval(dance);
  silence?.();
  robot = dance = silence = undefined;
  typed = '';
  ink(0);
  hero.classList.remove('rave');
  dial.textContent = text.dial;
};

const party = () => {
  hangUp();
  ink(digits.length);
  hero.classList.add('rave');
  dial.textContent = text.stop;
  say(text.rave, text.raveNote);
  silence = rave(text.phone);
  if (!still.matches) dance = setInterval(() => pose(move + 1), beat * 1000);
};

const wash = (paper: Element) => {
  paper.classList.remove('wet');
  void (paper as HTMLElement).offsetWidth;
  paper.classList.add('wet');
};

const press = (key: string) => {
  const button = $(`[data-key="${key}"]`);
  button.classList.add('down');
  setTimeout(() => button.classList.remove('down'), 160);
  if (key === '#') {
    if (!silence) return party();
    hangUp();
    return say('', text.hello);
  }
  if (silence) hangUp();
  beep(key);
  if (key === '*') {
    hangUp();
    ink(digits.length);
    wash($('#number'));
    say('', text.melted);
    return;
  }
  $('#number').classList.remove('wet');
  typed = (typed + key).slice(-text.phone.length);
  const n = right();
  ink(n);
  if (!still.matches) pose(move + 1);
  const wine = text.wines.find(([on]) => on === key)!;
  say(wine[1], wine[2]);
  if (n === text.phone.length) robot = setTimeout(party, 500);
};

const auto = (i = 0) => {
  press(text.phone[i]);
  if (i + 1 < text.phone.length) robot = setTimeout(auto, 330, i + 1);
};

for (const button of document.querySelectorAll<HTMLElement>('[data-key]'))
  button.addEventListener('click', () => {
    // Someone who takes over from the robot starts again.
    if (dial.textContent === text.stop && !silence) hangUp();
    press(button.dataset.key!);
  });

addEventListener('keydown', ({ key, metaKey, ctrlKey, altKey, repeat }) => {
  if (metaKey || ctrlKey || altKey || repeat) return;
  if (key.length === 1 && '0123456789*#'.includes(key))
    $(`[data-key="${key}"]`).click();
});

dial.addEventListener('click', () => {
  if (dial.textContent === text.stop) {
    hangUp();
    say('', text.hello);
    return;
  }
  hangUp();
  dial.textContent = text.stop;
  auto();
});

$('#number').addEventListener('animationend', ({ target }) => {
  if (target !== digits.at(-1)) return;
  $('#number').classList.remove('wet');
  ink(0);
});

const ice = $('#ice');
ice.addEventListener('click', () => {
  const wet = $('.bucket').classList.toggle('wet');
  ice.textContent = wet ? ice.dataset.dry! : ice.dataset.ice!;
});

document.addEventListener('visibilitychange', () => {
  if (!document.hidden || dial.textContent !== text.stop) return;
  hangUp();
  say('', text.hello);
});

for (const place of document.querySelectorAll<HTMLElement>('[data-until]'))
  place.hidden =
    Date.now() > Date.parse(`${place.dataset.until}T23:59:59+02:00`);
