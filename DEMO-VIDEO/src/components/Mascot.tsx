import type React from "react";
import { Easing, Img, Interactive, interpolate, staticFile, useCurrentFrame, type InteractivitySchema } from "remotion";

export type Pose = "happy" | "wink" | "look" | "concerned" | "front" | "idle";

// Width divided by height of each drawing in public/doel.
const RATIO: Record<Pose, number> = {
  happy: 0.937,
  wink: 0.963,
  look: 0.768,
  concerned: 0.827,
  front: 0.651,
  idle: 0.741,
};

type MascotProps = {
  readonly pose?: Pose;
  /** Height in video px. */
  readonly size?: number;
  /** Face the other way. */
  readonly flip?: boolean;
  readonly style?: React.CSSProperties;
};

const MascotInner = ({ pose = "idle", size = 420, flip = false, style }: MascotProps) => {
  const frame = useCurrentFrame();
  const width = size * RATIO[pose];
  const bob = Math.sin(frame / 13) * size * 0.012;
  const sway = Math.sin(frame / 21) * 1.4;
  return (
    <div style={{ width, height: size, ...style }}>
      <div
        style={{
          position: "absolute",
          left: "14%",
          right: "14%",
          bottom: -size * 0.03,
          height: size * 0.09,
          borderRadius: "50%",
          background: "radial-gradient(closest-side, rgba(13, 28, 28, 0.28), rgba(13, 28, 28, 0))",
          opacity: interpolate(frame, [4, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          scale: 1 - bob / (size * 0.1),
        }}
      />
      <div
        style={{
          width: "100%",
          height: "100%",
          transformOrigin: "50% 92%",
          opacity: interpolate(frame, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          scale: interpolate(frame, [0, 22], [0.55, 1], {
            easing: Easing.spring({ damping: 11, stiffness: 120, mass: 0.7 }),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            output: "perceptual-scale",
          }),
          translate: `0px ${-bob - size * 0.012}px`,
          rotate: `${sway}deg`,
        }}
      >
        <Img
          src={staticFile(`doel/${pose}.png`)}
          showInTimeline={false}
          style={{ width: "100%", height: "100%", scale: flip ? "-1 1" : "1 1" }}
        />
      </div>
    </div>
  );
};

const mascotSchema = {
  pose: {
    type: "enum",
    default: "idle",
    description: "Pose",
    variants: { happy: {}, wink: {}, look: {}, concerned: {}, front: {}, idle: {} },
  },
  size: { type: "number", default: 420, min: 60, max: 1000, step: 1, description: "Height", hiddenFromList: false },
  flip: { type: "boolean", default: false, description: "Face the other way" },
} as const satisfies InteractivitySchema;

/** Doel, the MediBridge mascot. He pops in, then breathes gently for as long as he is on screen. */
export const Mascot = Interactive.create({
  Component: MascotInner,
  layout: "none",
  schema: mascotSchema,
});
