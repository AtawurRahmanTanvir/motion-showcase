import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { B, sans } from "../../../brand/brand";
import { FocusWords, GlassCapsule, ramp, useBlurOut } from "../kit";

// Over the presenter: minimal lower caption, like Matt's "Find all the prompts in the description ↓".
// "Stick around till the end" → "Promo code at checkout  +10% extra credits".
export const PromoCaption: React.FC<{ promo: number; checkout: number; ten: number; duration: number }> = ({
  promo,
  checkout,
  ten,
  duration,
}) => {
  const frame = useCurrentFrame();
  const exit = useBlurOut(duration, 12);
  const inP = ramp(frame, 0, 18);
  const swap = ramp(frame, promo - 6, 12); // line 1 out, line 2 in
  const pct = Math.round(interpolate(ramp(frame, checkout, ten - checkout + 4), [0, 1], [0, 10]));
  const tenP = ramp(frame, ten - 2, 14);
  const checkP = ramp(frame, checkout, 12);

  return (
    <AbsoluteFill style={exit}>
      {/* soft bottom shade so the caption reads over the set */}
      <AbsoluteFill
        style={{ background: "linear-gradient(180deg, transparent 62%, rgba(8,5,3,0.55) 100%)", opacity: inP }}
      />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 92 }}>
        <div
          style={{
            opacity: inP,
            filter: `blur(${(1 - inP) * 16}px)`,
            transform: `translateY(${(1 - inP) * 30}px)`,
          }}
        >
          <GlassCapsule streakAt={promo}>
            <div style={{ position: "relative", height: 76, minWidth: 1120, display: "flex", alignItems: "center", justifyContent: "center" }}>
              {/* line 1 */}
              <div
                style={{
                  position: "absolute",
                  opacity: 1 - swap,
                  filter: `blur(${swap * 12}px)`,
                  transform: `translateY(${-swap * 20}px)`,
                  fontFamily: sans,
                  fontSize: 52,
                  fontWeight: 700,
                  whiteSpace: "nowrap",
                }}
              >
                <FocusWords text="Stick around till the end" at={4} step={3} />
              </div>
              {/* line 2 */}
              {frame >= promo - 6 && (
                <div
                  style={{
                    position: "absolute",
                    display: "flex",
                    alignItems: "center",
                    gap: 22,
                    opacity: swap,
                    filter: `blur(${(1 - swap) * 12}px)`,
                    transform: `translateY(${(1 - swap) * 20}px)`,
                    whiteSpace: "nowrap",
                  }}
                >
                  <span style={{ fontFamily: sans, fontSize: 52, fontWeight: 700 }}>
                    <FocusWords text="Promo code at checkout" at={promo} step={3} />
                  </span>
                  <span
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 22,
                      opacity: checkP,
                      filter: `blur(${(1 - checkP) * 10}px)`,
                    }}
                  >
                  <span style={{ width: 3, height: 48, borderRadius: 2, background: "rgba(243,160,111,0.8)" }} />
                  <span
                    style={{
                      fontFamily: sans,
                      fontSize: 60,
                      fontWeight: 700,
                      color: B.copperHi,
                      textShadow: `0 0 ${tenP * 24}px ${B.copperGlow}`,
                      minWidth: 150,
                    }}
                  >
                    +{pct}%
                  </span>
                  <span
                    style={{
                      fontFamily: sans,
                      fontSize: 46,
                      fontWeight: 700,
                      color: B.white,
                      opacity: tenP,
                    }}
                  >
                    extra credits
                  </span>
                  </span>
                </div>
              )}
            </div>
          </GlassCapsule>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
