import { AbsoluteFill, useCurrentFrame } from "remotion";

type Tone = "dawn" | "mist" | "deep";

const TONES: Record<Tone, { base: string; blobs: [string, string, string] }> = {
  // The app's own pastel wash: mint, lavender and a warm peach.
  dawn: {
    base: "linear-gradient(155deg, #e4f3ec 0%, #f1ecf8 46%, #f9ead2 100%)",
    blobs: ["rgba(160, 226, 208, 0.75)", "rgba(206, 196, 245, 0.7)", "rgba(250, 211, 150, 0.7)"],
  },
  // Cooler and greyer, for the problem.
  mist: {
    base: "linear-gradient(155deg, #e8ecee 0%, #e6e3ec 50%, #efe7dc 100%)",
    blobs: ["rgba(176, 196, 204, 0.6)", "rgba(196, 188, 214, 0.55)", "rgba(226, 204, 176, 0.55)"],
  },
  // Deep teal, for the title cards.
  deep: {
    base: "linear-gradient(155deg, #062a2b 0%, #0b4f4f 55%, #123f3a 100%)",
    blobs: ["rgba(45, 212, 191, 0.26)", "rgba(15, 118, 110, 0.5)", "rgba(245, 158, 11, 0.2)"],
  },
};

/** A soft wash of colour that drifts slowly, so a still scene never looks frozen. */
export const Backdrop = ({ tone = "dawn" }: { readonly tone?: Tone }) => {
  const frame = useCurrentFrame();
  const { base, blobs } = TONES[tone];
  const drift = (speed: number, phase: number, range: number) => Math.sin(frame / speed + phase) * range;
  return (
    <AbsoluteFill style={{ background: base, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          background: [
            `radial-gradient(900px 760px at ${18 + drift(170, 0, 5)}% ${20 + drift(210, 1, 6)}%, ${blobs[0]}, transparent 70%)`,
            `radial-gradient(980px 800px at ${84 + drift(190, 2, 5)}% ${12 + drift(160, 3, 7)}%, ${blobs[1]}, transparent 70%)`,
            `radial-gradient(1200px 820px at ${58 + drift(230, 4, 8)}% ${102 + drift(180, 5, 5)}%, ${blobs[2]}, transparent 70%)`,
          ].join(", "),
        }}
      />
    </AbsoluteFill>
  );
};
