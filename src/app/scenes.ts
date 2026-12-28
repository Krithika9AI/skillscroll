// Draws the dot patterns. Each one is worked out with a little maths, so no picture files are needed.

type Dot = [x: number, y: number, size: number];

const grid = (gap: number, size: (x: number, y: number) => number): Dot[] => {
  const dots: Dot[] = [];
  for (let row = 0; row * gap * 0.87 <= 400; row++)
    for (let column = 0; column * gap <= 408; column++) {
      const x = column * gap + (row % 2) * (gap / 2);
      const y = row * gap * 0.87;
      dots.push([x, y, size(x, y)]);
    }
  return dots;
};

const PATTERNS: ((turn: number) => Dot[])[] = [
  // a sunflower
  (turn) =>
    Array.from({ length: 460 }, (_, i) => {
      const angle = i * 2.39996 + turn;
      const far = Math.sqrt(i) * 8.6;
      return [200 + Math.cos(angle) * far, 200 + Math.sin(angle) * far, 0.8 + i / 105];
    }),
  // two ripples meeting
  (turn) =>
    grid(12, (x, y) => {
      const one = Math.sin(Math.hypot(x - 90 - turn * 12, y - 130) / 13);
      const two = Math.sin(Math.hypot(x - 320, y - 290 + turn * 10) / 13);
      return Math.max(0.5, 2.6 + (one + two) * 1.7);
    }),
  // a lit ball
  (turn) =>
    grid(9, (x, y) => {
      const [a, b] = [(x - 200) / 165, (y - 200) / 165];
      const far = a * a + b * b;
      if (far > 1) return 0;
      const light = a * Math.cos(turn) * 0.7 - b * 0.55 + Math.sqrt(1 - far) * 0.45;
      return 0.7 + 3.5 * Math.max(0, light);
    }),
  // waves
  (turn) =>
    Array.from({ length: 17 * 58 }, (_, i) => {
      const [row, step] = [Math.floor(i / 58), i % 58];
      const x = step * 7;
      const lift = Math.exp(-(((x - 200) / 105) ** 2)) * 46;
      return [x, 60 + row * 19 - lift * Math.sin(x / 27 + row * 0.7 + turn), 0.9 + (row / 17) * 2.3];
    }),
  // a galaxy
  (turn) =>
    Array.from({ length: 620 }, (_, i) => {
      const along = (i % 155) / 155;
      const angle = Math.floor(i / 155) * (Math.PI / 2) + along * 4.4 + turn + (((i * 37) % 17) / 17 - 0.5) * 0.5;
      const far = 14 + along * 176;
      return [200 + Math.cos(angle) * far, 200 + Math.sin(angle) * far * 0.72, 3.6 - along * 2.7];
    }),
  // folds
  (turn) =>
    grid(11, (x, y) => 2.5 + 2.1 * Math.sin((x + y) / 34 + 1.9 * Math.sin((x - y) / 78 + turn))),
];

// Ripples, waves and folds can fill any shape. The others are one whole thing, like a ball.
export const fills = (number: number) => number % PATTERNS.length % 2 === 1;

const saved = new Map<number, { size: number; path: string }[]>();

// Dots of the same size share one path, which keeps the page fast.
export function pattern(number: number) {
  let layers = saved.get(number);
  if (!layers) {
    const groups = new Map<number, string>();
    for (const [x, y, dot] of PATTERNS[number % PATTERNS.length]((number % 13) * 0.48)) {
      const size = Math.round(dot * 4) / 4;
      if (size >= 0.5) groups.set(size, `${groups.get(size) ?? ""}M${x.toFixed(1)} ${y.toFixed(1)}h0`);
    }
    layers = [...groups].map(([size, path]) => ({ size, path }));
    saved.set(number, layers);
  }
  return layers;
}
