import type React from "react";

type Segment = {
  text: string;
  relativeStart: number;
  relativeDuration: number;
};

export type GeneratedSceneItem = {
  rollType: "a-roll";
  id: string;
  start: number;
  duration: number;
  segments: Segment[];
  Component: React.FC<{ segments: Segment[] }>;
} | {
  rollType: "b-roll";
  id: string;
  start: number;
  duration: number;
  segments: Segment[];
  videoSrc: string;
  sourceImageSrc: string;
  lastFrameSrc: string;
  mediaDurationMs: number;
};

export const generatedScenes: GeneratedSceneItem[] = [];

export const totalDurationInFrames = 150;
