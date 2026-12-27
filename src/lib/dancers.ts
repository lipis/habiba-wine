// The two dancers are cut from simple shapes, posed by angles in degrees:
// 0 points down, positive turns to the right of the picture.
type Point = [number, number];
type Limb = [number, number];

export interface Pose {
  lean: number;
  head: number;
  arms: [Limb, Limb];
  legs: [Limb, Limb];
}

export interface Moves {
  her: Pose;
  him: Pose;
}

export const moves: Moves[] = [
  {
    her: {
      lean: 6,
      head: -8,
      arms: [
        [-95, -165],
        [100, 160],
      ],
      legs: [
        [-24, 8],
        [30, -14],
      ],
    },
    him: {
      lean: -8,
      head: 10,
      arms: [
        [-100, -170],
        [110, 172],
      ],
      legs: [
        [-52, 10],
        [34, -8],
      ],
    },
  },
  {
    her: {
      lean: -9,
      head: 12,
      arms: [
        [-150, -200],
        [62, 150],
      ],
      legs: [
        [-46, 24],
        [16, 2],
      ],
    },
    him: {
      lean: 9,
      head: -10,
      arms: [
        [-75, -160],
        [135, 165],
      ],
      legs: [
        [-20, 12],
        [62, -20],
      ],
    },
  },
  {
    her: {
      lean: 10,
      head: -14,
      arms: [
        [-60, 40],
        [150, 200],
      ],
      legs: [
        [-14, 0],
        [58, -34],
      ],
    },
    him: {
      lean: -10,
      head: 14,
      arms: [
        [-135, -165],
        [70, -30],
      ],
      legs: [
        [-66, 26],
        [20, 4],
      ],
    },
  },
  {
    her: {
      lean: -5,
      head: 6,
      arms: [
        [-120, -40],
        [120, 40],
      ],
      legs: [
        [-40, 30],
        [40, -30],
      ],
    },
    him: {
      lean: 5,
      head: -8,
      arms: [
        [-85, -175],
        [85, 175],
      ],
      legs: [
        [-44, 20],
        [44, -20],
      ],
    },
  },
];

const f = (n: number) => n.toFixed(1);

const step = ([x, y]: Point, angle: number, length: number): Point => {
  const a = (angle * Math.PI) / 180;
  return [x + Math.sin(a) * length, y + Math.cos(a) * length];
};

const dot = ([x, y]: Point, r: number) =>
  `M${f(x - r)} ${f(y)}a${r} ${r} 0 1 1 ${2 * r} 0a${r} ${r} 0 1 1 ${-2 * r} 0z`;

/** A piece of paper from one round end to the other. */
const piece = (a: Point, ra: number, b: Point, rb: number) => {
  const t = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const side = (p: Point, r: number, s: number) =>
    `${f(p[0] - Math.sin(t) * r * s)} ${f(p[1] + Math.cos(t) * r * s)}`;
  return `M${side(a, ra, 1)}A${ra} ${ra} 0 0 1 ${side(a, ra, -1)}L${side(b, rb, -1)}A${rb} ${rb} 0 0 1 ${side(b, rb, 1)}z`;
};

const mark = (a: Point, b: Point) =>
  `M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}`;

export const figure = (pose: Pose, who: 'her' | 'him', x: number) => {
  const him = who === 'him';
  const floor = 556;
  const thigh = 96;
  const shin = 98;
  const drop = Math.max(
    ...pose.legs.map(([a, b]) => step(step([0, 0], a, thigh), b, shin)[1]),
  );
  const hip: Point = [x, floor - drop];
  const up = 180 - pose.lean;
  const waist = step(hip, up, 52);
  const chest = step(hip, up, him ? 122 : 112);
  const neck = step(chest, up, 44);
  const head = step(neck, up - pose.head, 32);
  const across = up - 90;
  const cut: string[] = [];
  const shape = [
    piece(hip, him ? 34 : 40, waist, him ? 32 : 24),
    piece(waist, him ? 32 : 24, chest, him ? 40 : 28),
    piece(chest, him ? 20 : 15, neck, 13),
    piece(neck, 14, head, 26),
  ];

  pose.legs.forEach(([a, b], i) => {
    const side = i ? 1 : -1;
    const top = step(hip, across, -side * (him ? 16 : 21));
    const knee = step(top, a, thigh);
    const foot = step(knee, b, shin);
    const toe = step(foot, side * 74, him ? 22 : 36);
    shape.push(
      piece(top, him ? 28 : 31, knee, 18),
      piece(knee, 18, foot, 10),
      piece(foot, him ? 15 : 11, toe, him ? 12 : 7),
    );
    if (him) cut.push(mark(step(foot, b - 90, 20), step(foot, b + 90, 20)));
  });

  pose.arms.forEach(([a, b], i) => {
    const side = i ? 1 : -1;
    const top = step(chest, across, -side * (him ? 32 : 24));
    const elbow = step(top, a, 74);
    const hand = step(elbow, b, 66);
    shape.push(
      piece(top, him ? 19 : 13, elbow, him ? 14 : 10),
      piece(elbow, him ? 14 : 10, hand, 8),
      dot(hand, him ? 14 : 11),
    );
  });

  const face = up - pose.head;
  const eye = step(step(head, face - 90, him ? -9 : 9), face, 6);
  cut.push(mark(step(eye, 90, -4), step(eye, 90, 5)));
  const lines: string[] = [];
  if (him) {
    for (const side of [-1, 1]) {
      const root = step(step(head, face, 18), face + 90, side * 14);
      const mid = step(root, face - side * -28, 26);
      shape.push(
        piece(root, 9, mid, 6),
        piece(mid, 6, step(mid, face - side * 30, 24), 2),
      );
      shape.push(
        piece(
          step(head, face + 90, side * 20),
          8,
          step(head, face + side * 74, 42),
          3,
        ),
      );
    }
    shape.push(
      piece(step(head, face + 180, 12), 19, step(head, face + 188, 52), 3),
    );
    const root = step(hip, 90, 30);
    const bend = step(root, 115 + pose.lean * 2, 48);
    const end = step(bend, 20 - pose.lean * 3, 62);
    shape.push(piece(root, 9, bend, 8), piece(bend, 9, end, 17), dot(end, 17));
    cut.push(
      ...[-14, 0, 14].map((n) =>
        mark(
          step(step(waist, across, n - 5), up, 20 + n / 3),
          step(step(waist, across, n + 4), up, 26),
        ),
      ),
      ...[-7, 5].map((n) => mark(step(bend, 90, n), step(end, 90, n))),
    );
  } else {
    for (let i = 0; i < 6; i++) {
      const root = step(head, face + 60 + i * 10, 24);
      const mid = step(root, -40 - pose.head * 2 + i * 7, 54);
      const end = step(mid, -8 - pose.lean * 2 + i * 6, 62);
      lines.push(
        `M${f(root[0])} ${f(root[1])}Q${f(mid[0])} ${f(mid[1])} ${f(end[0])} ${f(end[1])}`,
      );
    }
    // The dress swings against the hips.
    const hem = step(hip, -pose.lean * 1.6, 66);
    const left = step(hem, -90 - pose.lean * 1.6, 66);
    const right = step(hem, 90 - pose.lean * 1.6, 66);
    shape.push(
      piece(waist, 25, left, 7),
      piece(waist, 25, right, 7),
      piece(waist, 25, hem, 30),
      piece(left, 7, right, 7),
    );
    for (const n of [-0.55, 0, 0.55]) {
      const end = step(hem, 90 - pose.lean * 1.6, n * 66);
      const start: Point = [
        end[0] + (waist[0] - end[0]) * 0.55,
        end[1] + (waist[1] - end[1]) * 0.55,
      ];
      cut.push(mark(start, end));
    }
    cut.push(mark(step(waist, across, -20), step(waist, across, 20)));
  }
  return { shape: shape.join(''), cut: cut.join(''), lines: lines.join('') };
};
