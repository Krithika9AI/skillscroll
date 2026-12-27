import { DAY_SCENES, SPACE_SCENES, type Scene } from "./scenes";

export type ThemeName = "space" | "day" | "notebook";

type Theme = { label: string; swatch: string; scenes: Scene[]; colors: Record<string, string> };

export const THEMES: Record<ThemeName, Theme> = {
  notebook: {
    label: "Notebook theme",
    swatch: "conic-gradient(#C9182F 0 33%, #FFC629 0 66%, #1FA37A 0)",
    scenes: DAY_SCENES,
    colors: {
      "--bg": "#2450B2",
      "--ink": "#FFFFFF",
      "--soft": "#DCE6FF",
      "--line": "#6F90DC",
      "--panel": "#FFFFFF",
      "--text": "#1D1A4B",
      "--chip": "#1B3F93",
      "--chip-ink": "#FFFFFF",
      "--chip-on": "#FFC629",
      "--chip-on-ink": "#1D1A4B",
      "--box": "transparent",
      "--box-ink": "#1F4FBF",
      "--button": "#FFC629",
      "--button-ink": "#1D1A4B",
    },
  },
  day: {
    label: "Day theme",
    swatch: "#BFE6FF",
    scenes: DAY_SCENES,
    colors: {
      "--bg": "#BFE6FF",
      "--ink": "#1D1A4B",
      "--soft": "#2F3A66",
      "--line": "#7FB4D6",
      "--panel": "#E3F4FF",
      "--text": "#1D1A4B",
      "--chip": "#FFFFFF",
      "--chip-ink": "#1D1A4B",
      "--chip-on": "#1D1A4B",
      "--chip-on-ink": "#FFFFFF",
      "--box": "#FFFFFF",
      "--box-ink": "#B0165A",
      "--button": "#1D1A4B",
      "--button-ink": "#FFFFFF",
    },
  },
  space: {
    label: "Space theme",
    swatch: "#14103A",
    scenes: SPACE_SCENES,
    colors: {
      "--bg": "#14103A",
      "--ink": "#FFFFFF",
      "--soft": "#CFC9F3",
      "--line": "#544A9C",
      "--panel": "#1D1750",
      "--text": "#FFFFFF",
      "--chip": "#30296B",
      "--chip-ink": "#FFFFFF",
      "--chip-on": "#FFFFFF",
      "--chip-on-ink": "#14103A",
      "--box": "#30296B",
      "--box-ink": "#FFE58A",
      "--button": "#8FE3E0",
      "--button-ink": "#14103A",
    },
  },
};

export const THEME_ORDER: ThemeName[] = ["notebook", "day", "space"];
