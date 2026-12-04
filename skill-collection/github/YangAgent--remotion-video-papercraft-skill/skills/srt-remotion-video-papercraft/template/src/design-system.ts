export type PaperPaletteKey = "cream" | "oat" | "blue" | "orange" | "yellow" | "green" | "charcoal";

export const designTokens = {
  color: {
    cream: "#FFF4D6",
    oat: "#E8CFA7",
    paper: "#FFF9E8",
    blue: "#2878C8",
    blueLight: "#8CC8EE",
    orange: "#F06434",
    yellow: "#F6C445",
    green: "#4E9B67",
    charcoal: "#263238",
    inkSoft: "#52616A",
    corrugation: "#B98552",
    shadow: "rgba(75, 48, 24, 0.24)",
  },
  lighting: {
    key: "rgba(255, 250, 221, 0.68)",
    fill: "rgba(255, 196, 92, 0.12)",
    vignette: "rgba(86, 52, 24, 0.10)",
  },
  shadow: {
    paperLow: "0 5px 9px rgba(75, 48, 24, 0.18)",
    paperMid: "0 12px 20px rgba(75, 48, 24, 0.22)",
    paperHigh: "0 22px 34px rgba(75, 48, 24, 0.24)",
  },
  typography: {
    sans: "'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', sans-serif",
  },
  safeArea: {
    captionBottom: 180,
    foregroundMaxYExclusive: 900,
  },
} as const;

export const hostDecor = {
  texturePath: "papercraft/paper-fiber.png",
  farWallHeight: 742,
  deskTop: 742,
  deskThickness: 54,
} as const;
