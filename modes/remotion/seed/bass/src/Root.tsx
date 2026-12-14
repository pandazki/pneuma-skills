import { Composition } from "remotion";
import { BassInRegister } from "./BassInRegister";

export const RemotionRoot = () => (
  <Composition
    id="BassInRegister"
    component={BassInRegister}
    durationInFrames={240}
    fps={30}
    width={1280}
    height={720}
  />
);
