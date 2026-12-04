import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import { loadFont as loadSerif } from "@remotion/google-fonts/InstrumentSerif";

// Channel brand kit: white / black / grey / red + warm copper (matches the avatar studio light).
// Motion styles read colours and fonts from here, never hard-code their own.

export const { fontFamily: sans } = loadInter("normal", {
  weights: ["400", "500", "600", "700", "800", "900"],
  subsets: ["latin"],
});
// Heavy italic Inter (same family) for big kinetic lockups, e.g. Higgsfield "GETTING *VIEWS*".
loadInter("italic", { weights: ["800", "900"], subsets: ["latin"] });
export const { fontFamily: mono } = loadMono("normal", { weights: ["400", "500"], subsets: ["latin"] });
// Accent serif italic, only for single emphasised words inside an Inter line (e.g. "The *setup*").
export const { fontFamily: serif } = loadSerif("italic", { weights: ["400"], subsets: ["latin"] });

// Keep things readable at a glance: text bold and large, card edges clearly lit,
// dark backgrounds always carry some copper light (user feedback 2026-10-29).
export const B = {
  black: "#100b08",
  charcoal: "#1a130e",
  card: "#261d17",
  cardHi: "#3a2b21",
  line: "rgba(255,214,186,0.28)",
  rim: "rgba(246,170,120,0.65)",
  grey: "#a39a93",
  greyDim: "rgba(255,240,230,0.72)",
  white: "#ffffff",
  copper: "#e07a45",
  copperHi: "#f3a06f",
  copperDeep: "#a9461d",
  copperGlow: "rgba(224,122,69,0.45)",
  ember: "#561e0a",
  red: "#e3263f",
};

export const FPS = 30;
export const sec = (s: number) => Math.round(s * FPS);
