import React from "react";
import { Composition, registerRoot } from "remotion";
import { Reel } from "./Reel";
import { EPISODES } from "./episodes";

const Root: React.FC = () => (
  <>
    {EPISODES.map((ep) => (
      <Composition
        key={ep.num}
        id={`Ep${String(ep.num).padStart(2, "0")}`}
        component={Reel}
        durationInFrames={ep.total}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ ep }}
      />
    ))}
  </>
);

registerRoot(Root);
