import React from 'react';
import {Composition, AbsoluteFill, useCurrentFrame, useVideoConfig, spring, interpolate} from 'remotion';

const Title: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame, fps, config: {damping: 14, stiffness: 120}});
  const y = interpolate(s, [0, 1], [60, 0]);
  return (
    <AbsoluteFill style={{backgroundColor: '#0A0A0F', justifyContent: 'center', alignItems: 'center'}}>
      <div style={{opacity: s, transform: `translateY(${y}px)`, color: '#F5C518', fontSize: 110, fontWeight: 800, fontFamily: 'sans-serif', letterSpacing: 2}}>
        MOTION STARTER
      </div>
    </AbsoluteFill>
  );
};

export const Root: React.FC = () => (
  <Composition id="StarterTest" component={Title} durationInFrames={150} fps={30} width={1920} height={1080} />
);
