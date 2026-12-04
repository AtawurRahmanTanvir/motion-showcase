import React from "react";
import {
  AbsoluteFill,
  Img,
  OffthreadVideo,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

type BrollSceneProps = {
  videoSrc: string;
  lastFrameSrc: string;
  mediaDurationMs: number;
  slotDurationInFrames: number;
};

export const BrollScene: React.FC<BrollSceneProps> = ({
  videoSrc,
  lastFrameSrc,
  mediaDurationMs,
  slotDurationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const mediaDurationInFrames = Math.max(1, Math.round((mediaDurationMs / 1000) * fps));
  const videoVisible = frame < Math.min(mediaDurationInFrames, slotDurationInFrames);

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Img
        src={staticFile(lastFrameSrc)}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
        }}
      />
      {videoVisible ? (
        <OffthreadVideo
          src={staticFile(videoSrc)}
          muted
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};
