import { AbsoluteFill, Freeze, Sequence, useVideoConfig } from "remotion";

import "../../cartoon-ui-style-guide.css";

import { BrollScene } from "../components/BrollScene";
import { designTokens } from "../design-system";
import { videoConfig } from "../video-config";
import {
  generatedScenes,
  totalDurationInFrames,
  type GeneratedSceneItem,
} from "./generated-scenes";

const renderScene = (scene: GeneratedSceneItem, slotDurationInFrames: number) => {
  if (scene.rollType === "a-roll") {
    const Component = scene.Component;
    return <Component segments={scene.segments} />;
  }

  return (
    <BrollScene
      videoSrc={scene.videoSrc}
      lastFrameSrc={scene.lastFrameSrc}
      mediaDurationMs={scene.mediaDurationMs}
      slotDurationInFrames={slotDurationInFrames}
    />
  );
};

export const Main: React.FC = () => {
  const { fps } = useVideoConfig();
  const msToFrames = (ms: number) => Math.round((ms / 1000) * fps);
  const firstScene = generatedScenes[0];
  const firstSceneStartFrame = firstScene ? msToFrames(firstScene.start) : 0;
  const firstSceneSlotDurationInFrames = firstScene
    ? generatedScenes.length > 1
      ? msToFrames(generatedScenes[1].start - firstScene.start)
      : totalDurationInFrames - firstSceneStartFrame
    : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: designTokens.color.cream, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          width: videoConfig.designWidth,
          height: videoConfig.designHeight,
          transform: `scale(${videoConfig.stageScale})`,
          transformOrigin: "top left",
          overflow: "hidden",
          fontFamily: designTokens.typography.sans,
          color: designTokens.color.charcoal,
        }}
      >
        {/* Preserve the SRT origin by freezing the first scene during its leading gap. */}
        {firstScene && firstSceneStartFrame > 0 ? (
          <Sequence
            name={`${firstScene.id}-preroll`}
            from={0}
            durationInFrames={firstSceneStartFrame}
          >
            <Freeze frame={0}>
              {renderScene(firstScene, firstSceneSlotDurationInFrames)}
            </Freeze>
          </Sequence>
        ) : null}

        {generatedScenes.map((scene, index) => {
          const fromFrame = msToFrames(scene.start);
          const slotDurationInFrames = index < generatedScenes.length - 1
            ? msToFrames(generatedScenes[index + 1].start - scene.start)
            : totalDurationInFrames - fromFrame;

          return (
            <Sequence
              key={scene.id}
              name={scene.id}
              from={fromFrame}
              durationInFrames={slotDurationInFrames}
              premountFor={fps}
            >
              {renderScene(scene, slotDurationInFrames)}
            </Sequence>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
