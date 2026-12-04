import { B, sans } from "../brand/brand";

// ai-trends style tokens, all derived from the shared channel brand kit (src/brand/brand.ts).
// Red stays this style's punch accent; copper replaces the old green "success" colour.
export const fontFamily = sans;
// Caption plates used Anton before the brand kit; they now use Inter ExtraBold (set weight 800 where used).
export const displayFont = sans;

export const C = {
  bg: B.black,
  bgLight: "#f3ede8",
  card: "rgba(38,29,23,0.92)",
  cardBorder: B.line,
  text: B.white,
  textDim: B.greyDim,
  textDark: "#1b1410",
  red: B.red,
  redDeep: "#b3122a",
  redDim: "#5a1019",
  green: B.copper,
};

export { FPS, sec } from "../brand/brand";
