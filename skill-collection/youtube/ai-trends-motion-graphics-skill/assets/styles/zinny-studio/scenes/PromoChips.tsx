import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { B, mono, sans, serif } from "../../../brand/brand";
import { GlassFrame, KickerChip, ramp, useFadeOut } from "../kit";

// Over the presenter, lower-left: "Stick around till the end" → "Promo code at checkout +10% extra credits".
export const PromoChips: React.FC<{ promo: number; ten: number; duration: number }> = ({ promo, ten, duration }) => {
  const frame = useCurrentFrame();
  const exit = useFadeOut(duration);
  const in1 = ramp(frame, 0, 16);
  const swap = ramp(frame, promo - 6, 12);
  const pct = Math.round(interpolate(ramp(frame, promo + 4, ten - promo), [0, 1], [0, 10]));
  const tenP = ramp(frame, ten - 2, 12);

  // 95px off the bottom: breathing room above the player controls
  const slot: React.CSSProperties = { position: "absolute", left: 70, bottom: 95 };
  return (
    <AbsoluteFill style={exit}>
      <AbsoluteFill style={{ background: "linear-gradient(20deg, rgba(10,5,2,0.55) 0%, transparent 45%)", opacity: in1 }} />
      {/* chip 1 */}
      <div
        style={{
          ...slot,
          opacity: in1 * (1 - swap),
          filter: `blur(${(1 - in1) * 14 + swap * 14}px)`,
          transform: `translateY(${(1 - in1) * 40 - swap * 30}px)`,
        }}
      >
        <KickerChip kicker="Stick around" text="Till the *end*" size={60} />
      </div>
      {/* chip 2 */}
      {frame >= promo - 6 && (
        <div style={{ ...slot, opacity: swap, filter: `blur(${(1 - swap) * 14}px)`, transform: `translateY(${(1 - swap) * 40}px)` }}>
          <GlassFrame radius={26} pad="20px 34px 24px" sheen={60}>
            <div style={{ fontFamily: mono, fontSize: 24, fontWeight: 500, letterSpacing: 3, color: B.greyDim, textTransform: "uppercase" }}>
              Promo code at checkout
            </div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 18, marginTop: 4, whiteSpace: "nowrap" }}>
              <span
                style={{
                  fontFamily: sans,
                  fontSize: 84,
                  fontWeight: 800,
                  letterSpacing: -2,
                  color: B.white,
                  textShadow: `0 0 ${tenP * 30}px rgba(243,160,111,0.6)`,
                  minWidth: 210,
                }}
              >
                +{pct}%
              </span>
              <span style={{ fontFamily: sans, fontSize: 56, fontWeight: 700, color: B.white, opacity: 0.4 + tenP * 0.6 }}>
                extra{" "}
                <span style={{ fontFamily: serif, fontStyle: "italic", fontWeight: 400, fontSize: 64, color: B.copperHi }}>credits</span>
              </span>
            </div>
          </GlassFrame>
        </div>
      )}
    </AbsoluteFill>
  );
};
