import { Audio } from "@remotion/media";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Blood } from "./scenes/Blood";
import { Bridges } from "./scenes/Bridges";
import { Explain } from "./scenes/Explain";
import { Family } from "./scenes/Family";
import { Inclusive } from "./scenes/Inclusive";
import { Intro } from "./scenes/Intro";
import { More } from "./scenes/More";
import { Outro } from "./scenes/Outro";
import { Problem } from "./scenes/Problem";
import { Timeline } from "./scenes/Timeline";
import { Trust } from "./scenes/Trust";

/**
 * The whole film: eleven scenes that follow the narration, over soft music.
 *
 * Each scene carries its own voice lines and captions, so moving or trimming a
 * scene keeps its sound with it. Neighbouring scenes cross-fade over 15 frames,
 * so the film is the sum of the scene lengths minus 10 x 15 frames:
 * 5,301 frames, or 176.7 seconds at 30 frames a second.
 */
export const MediBridgeDemo = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return (
    <>
      <TransitionSeries>
        <TransitionSeries.Sequence name="1 · Meet Doel" durationInFrames={441}>
          <Intro />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 15 })} />
        <TransitionSeries.Sequence name="2 · The problem" durationInFrames={537}>
          <Problem />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 15 })} />
        <TransitionSeries.Sequence name="3 · Three bridges" durationInFrames={326}>
          <Bridges />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 15 })} />
        <TransitionSeries.Sequence name="4 · Health Timeline" durationInFrames={537}>
          <Timeline />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 15 })} />
        <TransitionSeries.Sequence name="5 · Plain-Bangla explainer" durationInFrames={387}>
          <Explain />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 15 })} />
        <TransitionSeries.Sequence name="6 · Medicines and family care" durationInFrames={571}>
          <Family />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 15 })} />
        <TransitionSeries.Sequence name="7 · Blood Bridge" durationInFrames={496}>
          <Blood />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 15 })} />
        <TransitionSeries.Sequence name="8 · Bridge Pack and more" durationInFrames={449}>
          <More />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 15 })} />
        <TransitionSeries.Sequence name="9 · Built for everyone" durationInFrames={985}>
          <Inclusive />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 15 })} />
        <TransitionSeries.Sequence name="10 · Safe by design" durationInFrames={429}>
          <Trust />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: 15 })} />
        <TransitionSeries.Sequence name="11 · Team_Apocalypse" durationInFrames={293}>
          <Outro />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      {/* Soft under the voice; a little fuller before the first line and after the last.
          It starts 2.5 seconds into the track, past the slow swell of its first chord. */}
      <Audio
        name="Music"
        src={staticFile("audio/music.mp3")}
        trimBefore={75}
        volume={interpolate(
          frame,
          [0, 20, 40, 70, durationInFrames - 120, durationInFrames - 95, durationInFrames - 50, durationInFrames - 1],
          [0, 0.42, 0.42, 0.22, 0.22, 0.4, 0.4, 0],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
        )}
      />
    </>
  );
};
