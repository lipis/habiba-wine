import type { Color } from '../data/site';
import el from './el';
import en from './en';
import fr from './fr';

export interface Text {
  name: string;
  flag: string;
  languages: string;
  title: string;
  description: string;
  headline: string;
  hello: string;
  keypad: string;
  keys: { ice: string; rave: string };
  dial: string;
  stop: string;
  call: string;
  rave: string;
  raveNote: string;
  melted: string;
  colors: Record<Color, string>;
  list: string;
  listNote: string;
  shop: string;
  real: string;
  realText: string;
  /** What his card on the photo says. */
  card: string;
  ice: string;
  dry: string;
  save: string;
  who: string;
  /** What the photo shows, for people who can't see it. */
  photo: string;
  /** The Instagram name goes in place of {link}. */
  with: string;
  wash: string;
  whoText: string[];
  quote: string;
  source: string;
  now: string;
  store: string;
  /** The name goes in place of the {link}. */
  storeText: string;
  popup: string;
  map: string;
  /** What the photo of the store shows. */
  storePhoto: string;
  storeNote: string;
  importer: string;
  importerText: string;
  bar: string;
  barText: string;
  last: string;
  moderation: string;
  draft: string;
  /** Lipis goes in place of {lipis}. */
  made: string;
  /** On the page for a wrong address. */
  lost: string;
  lostLink: string;
}

export const languages: Record<string, Text> = { en, el, fr };
