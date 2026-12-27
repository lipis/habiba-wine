type Point = [number, number];

/** Where his card is torn, across and down, in % of the card on the photo. */
// prettier-ignore
const card: Point[] = [
  [58.5, 9.8], [59.3, 10.1], [59.4, 10.8], [59.2, 13.5], [58.9, 14.5],
  [58.3, 18.1], [58.7, 29.5], [58.2, 31.6], [57.9, 33.9], [57.3, 35.4],
  [57.3, 36.4], [56.8, 37.6], [56.5, 39.1], [56.5, 40.6], [56.1, 41.9],
  [55.9, 43.1], [56, 48.5], [55.3, 50.8], [55.1, 53], [54.4, 55.4],
  [54.1, 59.1], [54.1, 60.6], [53.9, 61.8], [53.8, 67.7], [53.2, 69.9],
  [53.4, 72.7], [53, 74.5], [53.3, 76.5], [52.9, 79.6], [52.7, 79.9],
  [53, 81.7], [52.7, 84.9], [53.4, 87.6], [53.6, 90.4], [52.7, 92.3],
  [52, 94.6], [51.8, 94.7],
];

/** The same tear going on above or below the card, as far as a screen goes. */
const further = ([x, y]: Point, step: number) => {
  let seed = 7;
  const uneven = () => (seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5;
  return Array.from({ length: 55 }, (_, i): Point => {
    const down = (i + 1) * step;
    return [x - down * 0.08 + uneven() * 2.4, y + down + uneven() * step];
  });
};

/** From the top of the screen to the bottom, as the points of a polygon(). */
export const tear = [
  ...further(card[0], -5).reverse(),
  ...card,
  ...further(card.at(-1)!, 5),
]
  .map((point) => point.map((n) => `${+n.toFixed(1)}%`).join(' '))
  .join(', ');
