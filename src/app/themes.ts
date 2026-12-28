// The two looks of the page (light and dark), and the look of every topic cover.

export type Mode = "light" | "dark";

export const MODES: Record<Mode, Record<string, string>> = {
  light: {
    "--bg": "#FFFFFF",
    "--ink": "#15181C",
    "--soft": "#5B626C",
    "--line": "#CDD2D9",
    "--panel": "#F3F5F7",
    "--accent": "#C4162A",
    "--accent-ink": "#FFFFFF",
  },
  dark: {
    "--bg": "#05070B",
    "--ink": "#F2F5F9",
    "--soft": "#A3AEBD",
    "--line": "#2C3542",
    "--panel": "#0E131B",
    "--accent": "#FFB366",
    "--accent-ink": "#05070B",
  },
};

export type Look = {
  cover: string; // background of the cover
  ink: string; // letters on the cover
  light: string; // button colour on the light page
  dark: string; // button colour on the dark page
  font: string;
  size: number; // title size on a cover that is 400 wide
  weight: number;
  spacing: string;
  height: number;
  italic?: boolean;
};

const WIDE = { font: "Archivo", size: 34, weight: 800, spacing: "-0.045em", height: 0.98 };
const SOFT = { font: "Fraunces", size: 42, weight: 400, spacing: "-0.035em", height: 1 };
const CHUNKY = { font: "Unbounded", size: 32, weight: 600, spacing: "-0.05em", height: 1.1 };
const SLANTED = {
  font: "Instrument Serif",
  size: 56,
  weight: 400,
  spacing: "-0.03em",
  height: 0.94,
  italic: true,
};

export const LOOKS = {
  robot: { cover: "#DDE1E6", ink: "#15181C", light: "#C4162A", dark: "#FF8A8F", ...WIDE },
  space: {
    cover: "#05070B",
    ink: "#F2F5F9",
    light: "#8A4A00",
    dark: "#FFB366",
    font: "Michroma",
    size: 29,
    weight: 400,
    spacing: "-0.03em",
    height: 1.2,
  },
  health: { cover: "#F9CDD3", ink: "#8E0F3A", light: "#A8133F", dark: "#FF9DB0", ...SOFT },
  phone: { cover: "#FFD028", ink: "#141414", light: "#765600", dark: "#FFD028", ...CHUNKY },
  screen: {
    cover: "#0B4534",
    ink: "#D9FFB0",
    light: "#0B6B4E",
    dark: "#A9F07F",
    font: "Doto",
    size: 43,
    weight: 900,
    spacing: "-0.04em",
    height: 1,
  },
  world: { cover: "#FF7A3D", ink: "#541400", light: "#AD3600", dark: "#FF9A5C", ...SLANTED },
} satisfies Record<string, Look>;

// Topics that people type get one of these, so they look designed too.
const SPARE: Look[] = [
  { cover: "#8FE0D0", ink: "#0C2B33", light: "#0B6660", dark: "#8FE0D0", ...WIDE },
  { cover: "#4A1026", ink: "#FFD9A0", light: "#8E1F45", dark: "#FFB9A0", ...SOFT },
  { cover: "#C9B8FF", ink: "#24124F", light: "#5B3FC0", dark: "#C9B8FF", ...CHUNKY },
  { cover: "#8E2F1C", ink: "#FFF1E2", light: "#8E2F1C", dark: "#FF9F85", ...SLANTED },
  { cover: "#BFE0FF", ink: "#0A2A4A", light: "#1257A0", dark: "#9CCBFF", ...SOFT },
];

export function numberFor(text: string) {
  return [...text].reduce((sum, letter) => (sum * 31 + letter.codePointAt(0)!) % 99991, 7);
}

export function spareLook(name: string) {
  return SPARE[numberFor(name) % SPARE.length];
}
