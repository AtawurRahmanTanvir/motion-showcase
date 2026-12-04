import { AbsoluteFill, staticFile } from "remotion";

import { designTokens, hostDecor } from "../design-system";

export type PaperWorkshopBackgroundVariant =
  | "workbench"
  | "open-wall"
  | "topdown-table"
  | "seamless-paper-sweep"
  | "oblique-work-surface"
  | "edge-paper-scraps"
  | "corner-color-washes"
  | "sparse-edge-chips"
  | "peripheral-color-sweep"
  | "blind-embossed-paper";

export const paperWorkshopBackgroundVariants: PaperWorkshopBackgroundVariant[] = [
  "workbench",
  "open-wall",
  "topdown-table",
  "seamless-paper-sweep",
  "oblique-work-surface",
  "edge-paper-scraps",
  "corner-color-washes",
  "sparse-edge-chips",
  "peripheral-color-sweep",
  "blind-embossed-paper",
];

type Props = {
  variant?: PaperWorkshopBackgroundVariant;
};

const PaperShelf: React.FC<{ left: number; top: number; colors: string[]; opacity?: number }> = ({
  left,
  top,
  colors,
  opacity = 0.54,
}) => {
  const texture = `url(${staticFile(hostDecor.texturePath)})`;
  return (
    <div style={{ position: "absolute", left, top, width: 248, height: 176, opacity }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 12,
          height: 24,
          border: `3px solid ${designTokens.color.charcoal}`,
          background: designTokens.color.oat,
          backgroundImage: texture,
          backgroundBlendMode: "multiply",
          boxShadow: "0 8px 0 #B98552, 0 14px 18px rgba(75,48,24,0.18)",
        }}
      />
      {colors.map((color, index) => (
        <div
          key={`${color}-${index}`}
          style={{
            position: "absolute",
            left: 26 + index * 66,
            bottom: 38,
            width: 48,
            height: 92 + index * 15,
            border: `3px solid ${designTokens.color.charcoal}`,
            borderRadius: "8px 10px 3px 4px",
            background: color,
            backgroundImage: texture,
            backgroundBlendMode: "multiply",
            boxShadow: "5px 5px 0 #B98552",
            transform: `rotate(${[-3, 2, -1][index]}deg)`,
          }}
        />
      ))}
    </div>
  );
};

const PaperNodeCluster: React.FC<{ left?: number; right?: number; top: number }> = ({ left, right, top }) => {
  const texture = `url(${staticFile(hostDecor.texturePath)})`;
  const pins = [
    { left: 28, top: 20, size: 54, color: designTokens.color.orange },
    { left: 126, top: 2, size: 44, color: designTokens.color.blue },
    { left: 204, top: 56, size: 60, color: designTokens.color.yellow },
    { left: 92, top: 116, size: 52, color: designTokens.color.green },
    { left: 220, top: 146, size: 38, color: designTokens.color.blueLight },
  ];

  return (
    <div style={{ position: "absolute", left, right, top, width: 286, height: 210, opacity: 0.48 }}>
      <div style={{ position: "absolute", left: 58, top: 70, width: 168, height: 8, borderRadius: 5, background: designTokens.color.charcoal, transform: "rotate(-12deg)", opacity: 0.72 }} />
      <div style={{ position: "absolute", left: 130, top: 92, width: 118, height: 8, borderRadius: 5, background: designTokens.color.charcoal, transform: "rotate(26deg)", opacity: 0.72 }} />
      {pins.map((pin, index) => (
        <div
          key={index}
          style={{
            position: "absolute",
            left: pin.left,
            top: pin.top,
            width: pin.size,
            height: pin.size,
            border: `3px solid ${designTokens.color.charcoal}`,
            borderRadius: "50%",
            background: pin.color,
            backgroundImage: texture,
            backgroundBlendMode: "multiply",
            boxShadow: "0 6px 0 #B98552, 0 10px 12px rgba(75,48,24,0.16)",
          }}
        />
      ))}
    </div>
  );
};

export const PaperWorkshopBackground: React.FC<Props> = ({ variant = "workbench" }) => {
  const texture = `url(${staticFile(hostDecor.texturePath)})`;
  const isTopdown = variant === "topdown-table";
  const isFrontalDesk = variant === "workbench" || variant === "open-wall";
  const isSweep = variant === "seamless-paper-sweep";
  const isOblique = variant === "oblique-work-surface";
  const isEdgeScraps = variant === "edge-paper-scraps";
  const isColorWashes = variant === "corner-color-washes";
  const isEdgeChips = variant === "sparse-edge-chips";
  const isColorSweep = variant === "peripheral-color-sweep";
  const isEmbossed = variant === "blind-embossed-paper";

  return (
    <AbsoluteFill style={{ zIndex: 0, overflow: "hidden", pointerEvents: "none" }}>
      <AbsoluteFill
        style={{
          background: isTopdown
            ? "linear-gradient(135deg, #F2D5A8 0%, #E7C28D 100%)"
            : isSweep
              ? "radial-gradient(ellipse at 52% 104%, rgba(209,166,108,0.24) 0%, rgba(243,218,178,0.13) 37%, transparent 63%), linear-gradient(180deg, #FFF9E9 0%, #F9EFD8 57%, #EED7B3 100%)"
              : isEdgeScraps
                ? "radial-gradient(circle at 46% 28%, rgba(255,255,255,0.72), transparent 54%), linear-gradient(145deg, #F8E9C8 0%, #EDD0A1 100%)"
                : isColorWashes
                  ? "radial-gradient(circle at -4% 18%, rgba(40,120,200,0.18) 0%, rgba(40,120,200,0.07) 18%, transparent 34%), radial-gradient(circle at 104% 82%, rgba(78,155,103,0.16) 0%, rgba(78,155,103,0.06) 18%, transparent 34%), linear-gradient(145deg, #FAEDCF 0%, #EECF9D 100%)"
                  : isEdgeChips
                    ? "radial-gradient(circle at 48% 24%, rgba(255,255,255,0.66), transparent 56%), linear-gradient(145deg, #F9EACB 0%, #EDCD9A 100%)"
                    : isColorSweep
                      ? "radial-gradient(circle at 92% 8%, rgba(246,196,69,0.11), transparent 30%), linear-gradient(145deg, #FAEDCF 0%, #EFD1A1 100%)"
                      : isEmbossed
                        ? "radial-gradient(circle at 10% 86%, rgba(246,196,69,0.10), transparent 31%), linear-gradient(150deg, #FAEDCF 0%, #EFD2A3 100%)"
                : `radial-gradient(circle at 26% 8%, ${designTokens.lighting.key}, transparent 46%), linear-gradient(180deg, #FFF8E5 0%, ${designTokens.color.cream} 76%, #E8C79B 100%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: -8,
          backgroundImage: texture,
          backgroundSize: "720px 720px",
          mixBlendMode: "multiply",
          opacity: isTopdown || isEdgeScraps ? 0.3 : 0.22,
        }}
      />

      {isFrontalDesk && (
        <>
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: hostDecor.deskTop,
              height: 338,
              background: `linear-gradient(180deg, #E9C796 0%, #DDB781 100%), ${texture}`,
              backgroundBlendMode: "multiply",
              borderTop: "6px solid rgba(114, 76, 37, 0.20)",
              boxShadow: "0 -14px 26px rgba(83, 55, 26, 0.11)",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: hostDecor.deskTop + hostDecor.deskThickness,
              height: 8,
              opacity: 0.42,
              background: "repeating-linear-gradient(90deg, #9A683D 0 18px, #C28D55 18px 32px)",
            }}
          />
        </>
      )}

      {variant === "workbench" && (
        <>
          <PaperNodeCluster right={86} top={188} />
          <PaperShelf left={54} top={482} colors={[designTokens.color.blue, designTokens.color.orange, designTokens.color.yellow]} />
          <PaperShelf left={1618} top={452} colors={[designTokens.color.green, designTokens.color.blue, designTokens.color.orange]} />
        </>
      )}

      {isSweep && (
        <>
          <div
            style={{
              position: "absolute",
              left: "9%",
              right: "9%",
              bottom: -76,
              height: 310,
              background: "radial-gradient(ellipse at center, rgba(155,108,58,0.12) 0%, rgba(155,108,58,0.07) 44%, transparent 74%)",
              transform: "scaleX(1.12)",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: "17%",
              right: "17%",
              bottom: 78,
              height: 124,
              background: "radial-gradient(ellipse at center, rgba(255,255,255,0.34) 0%, rgba(255,255,255,0.16) 42%, transparent 76%)",
            }}
          />
        </>
      )}

      {isOblique && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            clipPath: "polygon(0 66%, 100% 47%, 100% 100%, 0 100%)",
            background: `linear-gradient(164deg, rgba(247,224,188,0.98) 0%, rgba(220,180,126,0.98) 100%), ${texture}`,
            backgroundBlendMode: "multiply",
          }}
        />
      )}

      {isOblique && (
        <div
          style={{
            position: "absolute",
            left: -60,
            right: -60,
            top: 604,
            height: 7,
            background: "rgba(126,84,42,0.15)",
            transform: "rotate(-5.7deg)",
            transformOrigin: "center",
          }}
        />
      )}

      {isTopdown && (
        <>
          <div style={{ position: "absolute", left: -40, top: 188, width: 420, height: 84, borderRadius: 28, background: designTokens.color.blue, opacity: 0.32, transform: "rotate(-13deg)", boxShadow: "0 12px 20px rgba(75,48,24,0.15)" }} />
          <div style={{ position: "absolute", right: -58, bottom: 136, width: 390, height: 92, borderRadius: 34, background: designTokens.color.orange, opacity: 0.3, transform: "rotate(11deg)", boxShadow: "0 12px 20px rgba(75,48,24,0.15)" }} />
          <div style={{ position: "absolute", left: 90, right: 90, bottom: 72, height: 3, background: "rgba(82,62,38,0.13)", transform: "rotate(-1.2deg)" }} />
        </>
      )}

      {isEdgeScraps && (
        <>
          <div
            style={{
              position: "absolute",
              left: -188,
              top: 76,
              width: 410,
              height: 176,
              borderRadius: "28px 36px 42px 20px",
              background: designTokens.color.blue,
              backgroundImage: texture,
              backgroundBlendMode: "multiply",
              opacity: 0.34,
              transform: "rotate(-9deg)",
              boxShadow: "10px 12px 18px rgba(75,48,24,0.12)",
            }}
          />
          <div
            style={{
              position: "absolute",
              right: -232,
              top: 164,
              width: 448,
              height: 152,
              borderRadius: "42px 22px 34px 48px",
              background: designTokens.color.yellow,
              backgroundImage: texture,
              backgroundBlendMode: "multiply",
              opacity: 0.34,
              transform: "rotate(8deg)",
              boxShadow: "-10px 12px 18px rgba(75,48,24,0.11)",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: -116,
              bottom: -104,
              width: 480,
              height: 206,
              borderRadius: "34px 58px 26px 18px",
              background: designTokens.color.green,
              backgroundImage: texture,
              backgroundBlendMode: "multiply",
              opacity: 0.27,
              transform: "rotate(5deg)",
              boxShadow: "10px -10px 18px rgba(75,48,24,0.10)",
            }}
          />
          <div
            style={{
              position: "absolute",
              right: -132,
              bottom: -96,
              width: 366,
              height: 170,
              borderRadius: "52px 24px 18px 38px",
              background: designTokens.color.orange,
              backgroundImage: texture,
              backgroundBlendMode: "multiply",
              opacity: 0.3,
              transform: "rotate(-7deg)",
              boxShadow: "-9px -9px 16px rgba(75,48,24,0.10)",
            }}
          />
        </>
      )}

      {isEdgeChips && (
        <>
          <div
            style={{
              position: "absolute",
              left: 140,
              top: -20,
              width: 130,
              height: 56,
              borderRadius: "20px 28px 24px 18px",
              background: designTokens.color.orange,
              backgroundImage: texture,
              backgroundBlendMode: "multiply",
              boxShadow: "0 7px 12px rgba(75,48,24,0.07)",
              opacity: 0.4,
              transform: "rotate(-8deg)",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 318,
              top: 26,
              width: 74,
              height: 42,
              borderRadius: "16px 22px 18px 14px",
              background: designTokens.color.yellow,
              backgroundImage: texture,
              backgroundBlendMode: "multiply",
              boxShadow: "0 6px 10px rgba(75,48,24,0.06)",
              opacity: 0.34,
              transform: "rotate(9deg)",
            }}
          />
          <div
            style={{
              position: "absolute",
              right: -36,
              top: 206,
              width: 110,
              height: 64,
              borderRadius: "24px 30px 20px 26px",
              background: designTokens.color.blueLight,
              backgroundImage: texture,
              backgroundBlendMode: "multiply",
              boxShadow: "0 7px 12px rgba(75,48,24,0.065)",
              opacity: 0.38,
              transform: "rotate(-12deg)",
            }}
          />
          <div
            style={{
              position: "absolute",
              right: 110,
              bottom: -24,
              width: 148,
              height: 54,
              borderRadius: "22px 28px 18px 26px",
              background: designTokens.color.green,
              backgroundImage: texture,
              backgroundBlendMode: "multiply",
              boxShadow: "0 -5px 11px rgba(75,48,24,0.055)",
              opacity: 0.34,
              transform: "rotate(7deg)",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: -42,
              bottom: 212,
              width: 112,
              height: 50,
              borderRadius: "18px 26px 22px 16px",
              background: designTokens.color.blue,
              backgroundImage: texture,
              backgroundBlendMode: "multiply",
              boxShadow: "0 6px 11px rgba(75,48,24,0.06)",
              opacity: 0.3,
              transform: "rotate(12deg)",
            }}
          />
        </>
      )}

      {isColorSweep && (
        <>
          <div
            style={{
              position: "absolute",
              left: -300,
              bottom: -86,
              width: 760,
              height: 230,
              borderRadius: "45% 55% 42% 58%",
              background: designTokens.color.green,
              backgroundImage: texture,
              backgroundBlendMode: "multiply",
              boxShadow: "10px -8px 18px rgba(75,48,24,0.055)",
              opacity: 0.18,
              transform: "rotate(5deg)",
            }}
          />
          <div
            style={{
              position: "absolute",
              right: -130,
              top: -26,
              width: 310,
              height: 90,
              borderRadius: "42px 50px 38px 46px",
              background: designTokens.color.orange,
              backgroundImage: texture,
              backgroundBlendMode: "multiply",
              opacity: 0.16,
              transform: "rotate(-7deg)",
            }}
          />
        </>
      )}

      {isEmbossed && (
        <>
          <div
            style={{
              position: "absolute",
              right: -272,
              top: -78,
              width: 820,
              height: 236,
              borderRadius: "52% 48% 58% 42%",
              background: designTokens.color.blue,
              backgroundImage: texture,
              backgroundBlendMode: "multiply",
              opacity: 0.15,
              transform: "rotate(6deg)",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: -176,
              bottom: -54,
              width: 520,
              height: 152,
              borderRadius: "44% 56% 48% 52%",
              background: designTokens.color.yellow,
              backgroundImage: texture,
              backgroundBlendMode: "multiply",
              opacity: 0.17,
              transform: "rotate(-7deg)",
            }}
          />
          <div
            style={{
              position: "absolute",
              right: -72,
              bottom: 256,
              width: 168,
              height: 72,
              borderRadius: "34px 42px 30px 38px",
              background: designTokens.color.orange,
              backgroundImage: texture,
              backgroundBlendMode: "multiply",
              opacity: 0.14,
              transform: "rotate(-11deg)",
            }}
          />
        </>
      )}

      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 20% 4%, ${designTokens.lighting.key}, transparent 35%), radial-gradient(circle at 78% 26%, ${designTokens.lighting.fill}, transparent 38%), linear-gradient(90deg, ${designTokens.lighting.vignette}, transparent 9%, transparent 91%, ${designTokens.lighting.vignette})`,
          opacity: 0.58,
        }}
      />
    </AbsoluteFill>
  );
};
