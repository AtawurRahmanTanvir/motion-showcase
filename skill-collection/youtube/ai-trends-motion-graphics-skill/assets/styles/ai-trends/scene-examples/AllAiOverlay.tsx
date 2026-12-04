import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Burst, PopIn, useExit } from "../primitives";
import { C, displayFont } from "../theme";

// Overlay on the first avatar: "my face, my voice, the way I move, it's all AI."
// Thumbnail-style word boxes in one row along the bottom, each appearing as it's spoken.
// Frames are relative to the Sequence start.

// Dark glossy plates + a red banner, same palette as the rest of the video

const Plate: React.FC<{
  variant?: "dark" | "red";
  shineAt: number;
  children: React.ReactNode;
}> = ({ variant = "dark", shineAt, children }) => {
  const frame = useCurrentFrame();
  const sweep = interpolate(frame - shineAt, [4, 20], [-40, 140], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const dark = variant === "dark";
  return (
    <div
      style={{
        position: "relative",
        overflow: "hidden",
        padding: "10px 30px 14px",
        borderRadius: 20,
        background: dark
          ? "linear-gradient(180deg, rgba(78,78,84,0.92) 0%, rgba(24,24,27,0.94) 48%, rgba(10,10,12,0.96) 100%)"
          : `linear-gradient(180deg, #ff5a6b 0%, ${C.red} 45%, ${C.redDeep} 100%)`,
        border: dark ? "2.5px solid rgba(255,255,255,0.35)" : "2.5px solid rgba(255,200,200,0.6)",
        boxShadow: dark
          ? "0 18px 40px rgba(0,0,0,0.6), inset 0 2px 0 rgba(255,255,255,0.25)"
          : "0 18px 44px rgba(227,38,63,0.55), inset 0 3px 0 rgba(255,255,255,0.35)",
      }}
    >
      {/* glossy top half, like the reference plate */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          height: "48%",
          background: "linear-gradient(180deg, rgba(255,255,255,0.16), rgba(255,255,255,0.03))",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `linear-gradient(105deg, transparent ${sweep - 25}%, rgba(255,255,255,0.45) ${sweep}%, transparent ${sweep + 25}%)`,
        }}
      />
      <div style={{ position: "relative" }}>{children}</div>
    </div>
  );
};

// White lettering to match the rest of the video's palette
const PlateText: React.FC<{ text: string; size: number }> = ({ text, size }) => (
  <span
    style={{
      fontFamily: displayFont,
      fontWeight: 800,
      fontSize: size,
      lineHeight: 1.15,
      letterSpacing: -0.5,
      textTransform: "uppercase",
      color: "#fff",
      textShadow: "0 3px 0 rgba(0,0,0,0.55), 0 6px 12px rgba(0,0,0,0.45)",
      whiteSpace: "nowrap",
    }}
  >
    {text}
  </span>
);

export const AllAiOverlay: React.FC<{
  face: number;
  voice: number;
  move: number;
  allAi: number;
  duration: number;
}> = ({ face, voice, move, allAi, duration }) => {
  const frame = useCurrentFrame();
  const exit = useExit(duration);
  const items = [
    { at: face, label: "My face" },
    { at: voice, label: "My voice" },
    { at: move, label: "The way I move" },
  ];
  // Words get struck through once "it's all AI" lands
  const struck = interpolate(frame - allAi, [0, 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const SIZE = 54;

  return (
    <AbsoluteFill style={exit}>
      <AbsoluteFill
        style={{
          background: "linear-gradient(180deg, transparent 55%, rgba(0,0,0,0.6) 100%)",
          opacity: interpolate(frame - face, [0, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}
      />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 96 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, marginRight: 60 }}>
          {/* every plate is laid out from the start (invisible until its word) so the row never shifts */}
          {items.map((it) => (
              <PopIn key={it.label} delay={it.at} y={80} from={0.5} blur={14}>
                <div style={{ opacity: 1 - struck * 0.35 }}>
                  <Plate shineAt={it.at}>
                    <PlateText text={it.label} size={SIZE} />
                    <div
                      style={{
                        position: "absolute",
                        left: -10,
                        right: -10,
                        top: "52%",
                        height: 7,
                        borderRadius: 4,
                        background: C.red,
                        boxShadow: "0 2px 6px rgba(0,0,0,0.5)",
                        transform: `scaleX(${struck})`,
                        transformOrigin: "left",
                      }}
                    />
                  </Plate>
                </div>
              </PopIn>
          ))}

          {(
            <div style={{ position: "relative" }}>
              <div style={{ position: "absolute", left: "50%", top: "50%" }}>
                <Burst delay={allAi} inner={170} outer={300} />
              </div>
              <PopIn delay={allAi} from={1.8} rotate={-10} blur={10}>
                <div style={{ transform: "rotate(-4deg)" }}>
                  <Plate variant="red" shineAt={allAi}>
                    <span
                      style={{
                        fontFamily: displayFont,
                        fontWeight: 800,
                        fontSize: SIZE + 12,
                        lineHeight: 1.15,
                        letterSpacing: -0.5,
                        color: "#fff",
                        textShadow: "0 3px 0 rgba(110,0,15,0.9), 0 8px 14px rgba(0,0,0,0.4)",
                        whiteSpace: "nowrap",
                      }}
                    >
                      IT'S ALL AI
                    </span>
                  </Plate>
                </div>
              </PopIn>
            </div>
          )}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
