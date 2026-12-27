export const name = 'Habiba Wine';

/** The number on the label of Hotline. The site dials it, digit by digit. */
export const phone = '33744812190';
/** How the number breaks into lines on the poster. */
export const lines = ['3374', '481', '2190'];

export const instagram = 'habiba.wine';
/** On the photo in the about part, linked to Instagram. */
export const friend = 'lipis';
export const shop = 'https://090b15-4.myshopify.com';

/** His store, right next to +Τροφή. The map opens at the neighbour's door. */
export const store = {
  neighbour: 'sin_trofi',
  map: 'https://maps.app.goo.gl/13XJ2fQhdZsJ85YN8',
  /** The date of the pop-up leaves the page by itself after its last day. */
  until: '2027-01-15',
};

/** Their own domain. Until there is one, search engines stay out. */
export const domain: string = '';

export type Color = 'red' | 'rose' | 'white';

export interface Wine {
  key: string;
  name: string;
  year: number;
  color: Color;
  grapes: string;
  /** The page in the shop. */
  page: string;
}

/** One wine on each key of the phone, as the shop spells them. */
export const wines: Wine[] = [
  {
    key: '1',
    name: 'Hotline 33744812190',
    year: 2022,
    color: 'rose',
    grapes: 'Regent, Riesling',
    page: 'hotline',
  },
  {
    key: '2',
    name: 'Hotline Petnat Riesling',
    year: 2024,
    color: 'white',
    grapes: 'Riesling',
    page: '2024-hotline-petnat-riesling',
  },
  {
    key: '3',
    name: 'Agricultural Rave',
    year: 2023,
    color: 'white',
    grapes: 'Riesling',
    page: '2023-agricultural-rave',
  },
  {
    key: '4',
    name: 'Triangle of Sadness',
    year: 2022,
    color: 'red',
    grapes: 'Regent, Pinot Noir, Riesling',
    page: 'triangle-of-sadness',
  },
  {
    key: '5',
    name: 'Vin de Soif Blanc',
    year: 2022,
    color: 'white',
    grapes:
      'Johanniter, Riesling, Silvaner, Kerner, Müller-Thurgau, Chardonnay, Pinot Blanc',
    page: 'vin-de-soif-blanc',
  },
  {
    key: '6',
    name: 'Hotline Petnackt Rose',
    year: 2021,
    color: 'rose',
    grapes: 'Pinot Noir, Portugieser, Dornfelder',
    page: '2021-petnackt-rose',
  },
  {
    key: '7',
    name: 'Vin de Tété Pinot Noir',
    year: 2023,
    color: 'red',
    grapes: 'Pinot Noir',
    page: '2023-vin-de-tete-pinot-noir',
  },
  {
    key: '8',
    name: 'Vin de Soif Rouge',
    year: 2022,
    color: 'red',
    grapes: 'Trollinger, Pinot Noir, Zweigelt',
    page: 'vin-de-soif-rouge',
  },
  {
    key: '9',
    name: 'Hotline Petnackt Red',
    year: 2022,
    color: 'red',
    grapes: 'Dornfelder, Riesling',
    page: '2022-hotline-petnackt-red',
  },
  {
    key: '0',
    name: 'Eskalations Potential',
    year: 2022,
    color: 'white',
    grapes: 'Müller-Thurgau, Scheurebe',
    page: '2022-eskalations-potential',
  },
];
