// The two dancers, cut like lino, one for each ink. A move says where the hips,
// the hands and the feet are. The elbows and the knees follow by themselves.
type Point = [number, number];

interface Pose {
  /** The hips: from the dancer's place, and above the floor. */
  hip: Point;
  /** In degrees, clockwise. */
  lean: number;
  head: number;
  /** Where the hands are in the picture, first the left one as we see it. */
  hands: [Point, Point];
  /** From the dancer's place, and above the floor. */
  feet: [Point, Point];
  /** How far the glass or the bottle is tipped. */
  tip: number;
}

export interface Move {
  her: Pose;
  him: Pose;
}

/** What is printed, and what the knife took away. */
export interface Cut {
  shape: string;
  lines: string;
  cut: string;
  holes: string;
}

const FLOOR = 566;

/** The first two pour. All of them together are the dance. */
// prettier-ignore
export const moves: Move[] = [
  {
    her: { hip: [-6, 158], lean: -5, head: -2, hands: [[86, 322], [256, 300]], feet: [[-52, 0], [38, 0]], tip: -6 },
    him: { hip: [6, 164], lean: 3, head: -8, hands: [[290, 158], [488, 236]], feet: [[-56, 30], [20, 0]], tip: -146 },
  },
  {
    her: { hip: [0, 172], lean: 4, head: -10, hands: [[104, 204], [262, 286]], feet: [[-30, 0], [34, 12]], tip: 3 },
    him: { hip: [2, 158], lean: -7, head: 4, hands: [[294, 176], [474, 338]], feet: [[-34, 0], [62, 40]], tip: -138 },
  },
  // Apart.
  {
    her: { hip: [-10, 166], lean: -10, head: 6, hands: [[70, 236], [244, 176]], feet: [[-62, 34], [14, 0]], tip: 10 },
    him: { hip: [10, 156], lean: 10, head: -8, hands: [[298, 200], [492, 190]], feet: [[-16, 0], [74, 46]], tip: 12 },
  },
  // Cheers.
  {
    her: { hip: [8, 166], lean: 8, head: -10, hands: [[96, 326], [256, 232]], feet: [[-10, 0], [54, 50]], tip: 10 },
    him: { hip: [-4, 158], lean: -7, head: 6, hands: [[293, 222], [488, 210]], feet: [[-66, 40], [18, 0]], tip: -12 },
  },
  // They drink.
  {
    her: { hip: [-4, 162], lean: -7, head: -10, hands: [[84, 330], [231, 234]], feet: [[-46, 0], [34, 0]], tip: -66 },
    him: { hip: [8, 146], lean: 8, head: 14, hands: [[383, 206], [494, 322]], feet: [[-50, 0], [46, 0]], tip: 138 },
  },
  // They kick.
  {
    her: { hip: [-12, 172], lean: -14, head: 10, hands: [[60, 220], [222, 160]], feet: [[-14, 0], [84, 92]], tip: 14 },
    him: { hip: [16, 160], lean: 13, head: -10, hands: [[330, 184], [506, 214]], feet: [[-82, 86], [20, 0]], tip: 18 },
  },
  // Low, with open arms.
  {
    her: { hip: [0, 132], lean: 8, head: -14, hands: [[62, 330], [270, 222]], feet: [[-48, 0], [46, 0]], tip: 6 },
    him: { hip: [6, 104], lean: -5, head: 4, hands: [[292, 322], [528, 300]], feet: [[-56, 0], [60, 0]], tip: 10 },
  },
  // Up, with both hands in the air.
  {
    her: { hip: [0, 178], lean: 3, head: -4, hands: [[112, 158], [250, 150]], feet: [[-14, 24], [16, 0]], tip: -8 },
    him: { hip: [0, 168], lean: -4, head: -4, hands: [[312, 172], [478, 170]], feet: [[-14, 0], [30, 30]], tip: 10 },
  },
];

const f = (n: number) => +n.toFixed(1);
const at = (p: Point) => `${f(p[0])} ${f(p[1])}`;
const line = (...points: Point[]) => `M${points.map(at).join('L')}`;

/** Somewhere on the way from one point to the other. */
const between = (a: Point, b: Point, t: number): Point => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
];

/** Turns a point of a drawing clockwise, and puts it in the picture. */
const turn = ([u, v]: Point, [x, y]: Point, angle: number): Point => {
  const a = (angle * Math.PI) / 180;
  return [
    x + u * Math.cos(a) - v * Math.sin(a),
    y + u * Math.sin(a) + v * Math.cos(a),
  ];
};
const place = (drawing: string, to: Point, angle: number) =>
  drawing.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, u, v) =>
    at(turn([+u, +v], to, angle)),
  );

const dot = ([x, y]: Point, r: number) =>
  `M${f(x - r)} ${f(y)}a${r} ${r} 0 1 1 ${2 * r} 0a${r} ${r} 0 1 1 ${-2 * r} 0z`;

/** A piece from one round end to the other. All pieces run clockwise. */
const piece = (a: Point, ra: number, b: Point, rb: number) => {
  const t = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const side = (p: Point, r: number, s: number) =>
    at([p[0] - Math.sin(t) * r * s, p[1] + Math.cos(t) * r * s]);
  return `M${side(a, ra, 1)}A${ra} ${ra} 0 0 1 ${side(a, ra, -1)}L${side(b, rb, -1)}A${rb} ${rb} 0 0 1 ${side(b, rb, 1)}z`;
};

/** The elbow or the knee, and the hand or the foot as far as it reaches. */
const reach = (
  from: Point,
  to: Point,
  upper: number,
  lower: number,
  side: number,
) => {
  const far = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const long = Math.min(far, upper + lower - 0.5);
  const end = between(from, to, long / far);
  const open = Math.acos(
    (upper ** 2 + long ** 2 - lower ** 2) / (2 * upper * long),
  );
  const a = Math.atan2(end[1] - from[1], end[0] - from[0]) + side * open;
  return {
    middle: [
      from[0] + Math.cos(a) * upper,
      from[1] + Math.sin(a) * upper,
    ] as Point,
    end,
  };
};

/** Small cuts along an arm or a leg, like fur. */
const fur = (a: Point, b: Point, wide: number, count: number) => {
  const angle = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI - 90;
  return Array.from({ length: count }, (_, i) => {
    const spot = between(a, b, 0.16 + (i * 0.8) / count);
    const x = (((i * 2) % 3) - 1) * wide;
    return line(turn([x, 0], spot, angle), turn([x - 2, 9], spot, angle));
  }).join('');
};

// Her drawings look right and his look left. 0 0 is the middle of the head, the
// hips, the ankle, or the hand on the glass and the bottle.
// prettier-ignore
const HER = {
  head: 'M-11 44C-13 32 -22 22 -24 6C-27 -20 -10 -33 7 -31C17 -29 22 -22 22 -13L23 -7L33 6L25 9L28 13L24 16L27 20L23 23C25 30 20 35 11 32L10 44z',
  eye: 'M4 -5C9 -12 16 -11 20 -6C15 -1 9 -1 4 -5zM11.4 -6C11.4 -9.4 16.6 -9.4 16.6 -6C16.6 -2.6 11.4 -2.6 11.4 -6z',
  ear: 'M-6 2C-2 0 0 6 -4 9M-4 14L-4 19',
  body: 'M-9 -150L9 -150C10 -140 18 -139 27 -133C32 -118 24 -100 17 -66L19 -40L-19 -40L-17 -66C-24 -100 -32 -118 -27 -133C-18 -139 -10 -140 -9 -150z',
  collar: 'M-19 -128C-10 -116 10 -116 19 -128',
  foot: 'M-8 -12L7 -12C8 -2 14 3 26 6C34 8 38 10 39 14L8 14L-2 8L-4 14L-9 14C-11 6 -10 -4 -8 -12z',
  glass: 'M-13 24L13 24M0 24L0 -10M-15 -50C-18 -28 -13 -11 0 -10C13 -11 18 -28 15 -50z',
  wine: 'M16 -33C15 -18 9 -10 0 -10C-9 -10 -15 -18 -16 -33z',
};
// prettier-ignore
const HIM = {
  head: 'M1 44C-8 50 -16 58 -20 70C-31 54 -35 38 -30 23L-21 19L-29 15L-22 11L-34 11L-37 5L-18 -8L-20 -13C-20 -21 -15 -27 -5 -28C12 -29 28 -18 26 4C25 22 15 32 14 46z',
  eye: 'M-2 -6C-7 -13 -14 -12 -18 -7C-13 -2 -7 -2 -2 -6zM-14.6 -7C-14.6 -10.4 -9.4 -10.4 -9.4 -7C-9.4 -3.6 -14.6 -3.6 -14.6 -7z',
  horns: 'M4 -24C-4 -46 4 -62 24 -70C14 -56 15 -42 20 -22zM-12 -24C-22 -44 -18 -62 -2 -74C-8 -58 -4 -44 2 -26z',
  ear: 'M10 -4C22 -16 36 -18 48 -14C40 -4 28 6 14 8z',
  hair: 'M14 0C22 -8 30 -10 38 -10M-13 32C-16 42 -16 50 -14 56M-22 30C-25 40 -24 46 -23 52M-4 34C-8 40 -10 44 -10 48',
  body: 'M-13 -160L13 -160C15 -148 28 -147 38 -139C46 -126 40 -104 31 -70C30 -44 32 -24 33 -4C28 22 -28 22 -33 -4C-32 -24 -30 -44 -31 -70C-40 -104 -46 -126 -38 -139C-28 -147 -15 -148 -13 -160z',
  chest: 'M-20 -116C-12 -106 -4 -108 -1 -114M4 -114C8 -106 16 -106 22 -116M-9 -86L9 -86M-8 -69L8 -69M-1 -50L1 -46M-28 -20L-19 -10L-9 -21L0 -10L10 -21L20 -10L28 -20',
  hoof: 'M12 -16C14 -6 15 4 14 15L-25 15L-25 8C-20 0 -12 -6 -10 -16z',
  tail: 'M-4 -8C26 -46 68 -42 78 0C86 36 74 62 98 98C60 92 38 56 44 16C44 -4 24 -8 0 10z',
  strands: 'M60 -10C70 24 60 54 80 84M50 2C54 34 56 56 68 76M40 -14C52 -16 56 -6 58 4',
  bottle: 'M-7 -34L7 -34L7 6C8 18 20 22 20 40L20 98L-20 98L-20 40C-20 22 -8 18 -7 6z',
  label: 'M-14 48L14 48L14 82L-14 82zM-8 58L8 58L8 61L-8 61zM-8 68L3 68L3 71L-8 71z',
};

const cutHer = (pose: Pose): Cut & { hand: Point } => {
  const hip: Point = [180 + pose.hip[0], FLOOR - pose.hip[1]];
  const body = (u: number, v: number) => turn([u, v], hip, pose.lean);
  const shape: string[] = [];
  const cut: string[] = [];

  const hem = pose.feet.map(([x, y], i): Point => {
    const side = i ? 1 : -1;
    const top = body(side * 12, 0);
    const leg = reach(top, [180 + x, FLOOR - 14 - y], 92, 84, -side);
    const flat = y < 8 ? 0 : Math.min(40, y);
    shape.push(
      piece(top, 24, leg.middle, 14),
      piece(leg.middle, 14, leg.end, 7),
      place(HER.foot, leg.end, flat),
    );
    // The dress goes where the knees go, and swings against the hips.
    const knee = between(top, leg.middle, 0.78);
    return [knee[0] + side * 27 - pose.lean, knee[1] + 4];
  });

  const waist = [body(-19, -52), body(19, -52)];
  const folds = Array.from({ length: 6 }, (_, i): Point => {
    const [x, y] = between(hem[1], hem[0], i / 5);
    return [x, y + 18 * Math.sin((Math.PI * i) / 5)];
  });
  shape.push(
    `M${at(waist[1])}Q${f(waist[1][0] + 10)} ${f(waist[1][1] + 34)} ${at(folds[0])}` +
      folds
        .slice(1)
        .map((fold, i) => {
          const [x, y] = between(folds[i], fold, 0.5);
          return `Q${f(x)} ${f(y + 14)} ${at(fold)}`;
        })
        .join('') +
      `Q${f(waist[0][0] - 10)} ${f(waist[0][1] + 34)} ${at(waist[0])}z`,
  );
  for (const i of [1, 2, 3, 4]) {
    const root = between(waist[1], waist[0], i / 5);
    cut.push(line(between(root, folds[i], 0.3), between(root, folds[i], 0.98)));
  }
  cut.push(
    line(body(-17, -56), body(17, -56)),
    place(HER.collar, hip, pose.lean),
  );

  shape.push(place(HER.body, hip, pose.lean));
  let hand: Point = [0, 0];
  pose.hands.forEach((to, i) => {
    const top = body(i ? 20 : -20, -126);
    const arm = reach(top, to, 70, 62, i ? 1 : -1);
    shape.push(
      piece(top, 9, arm.middle, 8),
      piece(arm.middle, 8, arm.end, 6),
      dot(arm.end, 8.5),
    );
    if (i) hand = arm.end;
  });

  const angle = pose.lean + pose.head;
  const head = turn([0, -40], body(0, -150), angle);
  shape.push(place(HER.head, head, angle));
  cut.push(place(HER.ear, head, angle));
  // The hair flies the other way.
  const wind = pose.lean * 2.2 + pose.head * 0.6;
  const hair = Array.from({ length: 7 }, (_, i) => {
    const root = turn([-6 - i * 2.6, -26 + i * 7], head, angle);
    const a = turn([-34 + i * 3, -6 + i], root, wind * 0.3);
    const b = turn([-10 - i, 42], a, wind);
    const c = turn([-26 + i * 2, 26 - i], b, wind * 0.8);
    return `M${at(root)}C${at(a)} ${at(b)} ${at(c)}`;
  });
  return {
    shape: shape.join(''),
    lines: place(HER.glass, hand, pose.tip) + hair.join(''),
    cut: cut.join(''),
    holes: place(HER.eye, head, angle),
    hand,
  };
};

const cutHim = (pose: Pose): Cut & { hand: Point } => {
  const hip: Point = [395 + pose.hip[0], FLOOR - pose.hip[1]];
  const body = (u: number, v: number) => turn([u, v], hip, pose.lean);
  const shape: string[] = [];
  const cut: string[] = [];

  const root = body(24, -12);
  shape.push(place(HIM.tail, root, -pose.lean * 1.3));
  cut.push(place(HIM.strands, root, -pose.lean * 1.3));

  pose.feet.forEach(([x, y], i) => {
    const side = i ? 1 : -1;
    const top = body(side * 14, 0);
    const leg = reach(top, [395 + x, FLOOR - 15 - y], 92, 76, -side);
    const flat = y < 8 ? 0 : -Math.min(40, y);
    shape.push(
      piece(top, 27, leg.middle, 17),
      piece(leg.middle, 17, leg.end, 10),
      place(HIM.hoof, leg.end, flat),
    );
    cut.push(
      fur(top, leg.middle, 11, 7),
      fur(leg.middle, leg.end, 5, 4),
      line(turn([-18, -8], leg.end, flat), turn([18, -8], leg.end, flat)),
    );
  });

  shape.push(place(HIM.body, hip, pose.lean));
  cut.push(place(HIM.chest, hip, pose.lean));
  let hand: Point = [0, 0];
  pose.hands.forEach((to, i) => {
    const top = body(i ? 30 : -30, -131);
    const arm = reach(top, to, 70, 64, i ? 1 : -1);
    shape.push(
      piece(top, 14, arm.middle, 11),
      piece(arm.middle, 11, arm.end, 8),
      dot(arm.end, 11.5),
    );
    if (!i) hand = arm.end;
  });
  shape.push(place(HIM.bottle, hand, pose.tip));

  const angle = pose.lean + pose.head;
  const head = turn([0, -42], body(0, -156), angle);
  shape.push(place(HIM.head + HIM.horns + HIM.ear, head, angle));
  cut.push(place(HIM.hair, head, angle));
  return {
    shape: shape.join(''),
    lines: '',
    cut: cut.join(''),
    holes: place(HIM.eye, head, angle) + place(HIM.label, hand, pose.tip),
    hand,
  };
};

/** Everything on the picture. The wine has the color of the bottle. */
export const draw = ({ her, him }: Move) => {
  const woman = cutHer(her);
  const satyr = cutHim(him);
  let wine = place(HER.wine, woman.hand, her.tip);
  if (him.tip < -95) {
    const [x, y] = turn([0, -34], satyr.hand, him.tip);
    const [to, top] = turn([0, -30], woman.hand, her.tip);
    wine += `M${f(x - 4)} ${f(y - 3)}L${f(x + 3)} ${f(y + 4)}Q${f(to + 4)} ${f(y + 16)} ${f(to + 3)} ${f(top)}L${f(to - 3)} ${f(top)}Q${f(to - 4)} ${f(y + 8)} ${f(x - 4)} ${f(y - 3)}z`;
  }
  return { her: woman, him: satyr, wine };
};
