import React from 'react';
import { AbsoluteFill, Easing, useCurrentFrame } from 'remotion';
import { t } from './anim';

/**
 * Caption shell. The product window underneath never fades, so all this has
 * to do is hand one caption over to the next: the outgoing one leaves *upward*
 * while the incoming one rises from below.
 *
 * `overlap` defaults to 22 frames (about 0.37s at 60fps). At 30fps use ~11.
 */
export const SceneWrap: React.FC<{
  d: number;
  children: React.ReactNode;
  fadeIn?: boolean;
  overlap?: number;
}> = ({ d, children, fadeIn = true, overlap = 22 }) => {
  const f = useCurrentFrame();
  const out = t(f, [d - overlap, d], Easing.in(Easing.quad));
  const opacity = Math.min(fadeIn ? t(f, [0, overlap]) : 1, 1 - out);
  return (
    <AbsoluteFill
      style={{
        opacity,
        transform: `translateY(${-out * 26}px)`,
        filter: out > 0 ? `blur(${out * 6}px)` : 'none',
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/** Caption block, parked on one side of the frame. */
export const Side: React.FC<{
  side: 'left' | 'right';
  top?: number;
  width?: number;
  children: React.ReactNode;
}> = ({ side, top, width = 500, children }) => (
  <div
    style={{
      position: 'absolute',
      left: side === 'left' ? 120 : undefined,
      right: side === 'right' ? 120 : undefined,
      ...(top === undefined ? { top: '50%', transform: 'translateY(-50%)' } : { top }),
      width,
    }}
  >
    {children}
  </div>
);
