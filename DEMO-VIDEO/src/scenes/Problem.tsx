import { Audio } from "@remotion/media";
import type React from "react";
import { Easing, Interactive, Track, interpolate, staticFile, useCurrentFrame, type InteractivitySchema } from "remotion";
import { SANS, SERIF } from "../fonts";
import { Backdrop } from "../components/Backdrop";
import { Card, Subtitle } from "../components/Bits";
import { Mascot } from "../components/Mascot";
import { Eyebrow, Headline } from "../components/Type";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/* A sheet of paper that drops onto the pile. */
type PaperProps = { readonly title: string; readonly color?: string; readonly style?: React.CSSProperties };

const PaperInner = ({ title, color = "#0f766e", style }: PaperProps) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ width: 250, height: 326, ...style }}>
      <div
        style={{
          boxSizing: "border-box",
          width: "100%",
          height: "100%",
          padding: 24,
          borderRadius: 14,
          background: "#fffdf8",
          border: "1px solid rgba(13, 28, 28, 0.08)",
          boxShadow: "0 22px 40px -20px rgba(13, 28, 28, 0.45)",
          opacity: interpolate(frame, [0, 8], [0, 1], clamp),
          translate: interpolate(frame, [0, 22], ["0px -150px", "0px 0px"], { easing: Easing.bezier(0.3, 1.3, 0.5, 1), ...clamp }),
          rotate: interpolate(frame, [0, 22], ["-9deg", "0deg"], { easing: Easing.bezier(0.16, 1, 0.3, 1), ...clamp }),
        }}
      >
        <div style={{ width: "58%", height: 22, borderRadius: 6, background: color }} />
        <div style={{ marginTop: 14, fontFamily: SANS, fontSize: 22, fontWeight: 600, color: "#4f5f5c" }}>{title}</div>
        {[92, 78, 86, 60, 82, 70, 44].map((width, line) => (
          <div key={line} style={{ marginTop: 16, width: `${width}%`, height: 9, borderRadius: 9, background: "rgba(13, 28, 28, 0.12)" }} />
        ))}
      </div>
    </div>
  );
};

const Paper = Interactive.create({
  Component: PaperInner,
  layout: "none",
  schema: {
    title: { type: "string", default: "", description: "Title" },
    color: { type: "color", default: "#0f766e", description: "Header colour" },
  } as const satisfies InteractivitySchema,
});

/* One number from the research, with what it measures and where it comes from. */
type StatProps = {
  readonly value: string;
  readonly label: string;
  readonly source: string;
  readonly color?: string;
  readonly style?: React.CSSProperties;
};

const StatInner = ({ value, label, source, color = "#b91c1c", style }: StatProps) => (
  <Card style={{ width: 384, height: 336, padding: "28px 32px", ...style }}>
    <div style={{ fontFamily: SERIF, fontSize: 104, lineHeight: 1, letterSpacing: "-0.02em", color }}>{value}</div>
    <div style={{ marginTop: 12, fontFamily: SANS, fontSize: 29, fontWeight: 600, lineHeight: 1.26, color: "#0d1c1c" }}>{label}</div>
    <div style={{ marginTop: 10, fontFamily: SANS, fontSize: 21, lineHeight: 1.3, color: "#4f5f5c" }}>{source}</div>
  </Card>
);

const Stat = Interactive.create({
  Component: StatInner,
  layout: "none",
  schema: {
    value: { type: "string", default: "", description: "Number" },
    label: { type: "string", default: "", description: "What it measures" },
    source: { type: "string", default: "", description: "Source" },
    color: { type: "color", default: "#b91c1c", description: "Number colour" },
  } as const satisfies InteractivitySchema,
});

/** The problem: paper, low health literacy, missed doses and blood from strangers. */
const ProblemInner = () => {
  return (
    <>
      <Backdrop tone="mist" />

      <Eyebrow name="Section" from={10} style={{ position: "absolute", left: 120, top: 92 }}>
        The problem
      </Eyebrow>
      <Headline name="Headline" from={22} accent="a drawer of paper." style={{ position: "absolute", left: 120, top: 144, width: 860, fontSize: 82 }}>
        A family’s health history lives in a drawer of paper.
      </Headline>

      <Paper name="Paper: prescription" title="Prescription" color="#0f766e" from={52} style={{ position: "absolute", left: 150, top: 520, rotate: "-11deg" }} />
      <Paper name="Paper: lab report" title="Lab report" color="#d97706" from={70} style={{ position: "absolute", left: 330, top: 468, rotate: "6deg" }} />
      <Paper name="Paper: discharge" title="Hospital discharge" color="#b91c1c" from={88} style={{ position: "absolute", left: 520, top: 540, rotate: "-4deg" }} />
      <Paper name="Paper: vaccine card" title="Vaccine card" color="#1d4ed8" from={104} style={{ position: "absolute", left: 250, top: 610, rotate: "13deg" }} />
      <Mascot name="Doel, concerned" pose="concerned" size={360} from={118} style={{ position: "absolute", left: 700, top: 560 }} />

      <Stat
        name="Stat: paper"
        from={160}
        value="51.4%"
        label="still rely on paper records"
        source="Digital Health, 2024"
        color="#a14a07"
        style={{ position: "absolute", left: 1010, top: 150 }}
      />
      <Stat
        name="Stat: health literacy"
        from={253}
        value="43%"
        label="of chronic-disease patients have limited health literacy"
        source="Nationwide study, 2024"
        color="#0b5e5e"
        style={{ position: "absolute", left: 1414, top: 150 }}
      />
      <Stat
        name="Stat: adherence"
        from={376}
        value="45%"
        label="did not take their medicines well"
        source="Hypertension centre, Rangpur"
        color="#1d4ed8"
        style={{ position: "absolute", left: 1010, top: 510 }}
      />
      <Stat
        name="Stat: blood"
        from={428}
        value="30%"
        label="of donated blood comes from voluntary donors"
        source="950,000 units needed a year"
        color="#b91c1c"
        style={{ position: "absolute", left: 1414, top: 510 }}
      />

      <Track name="Voice">
        <Audio name="A drawer of paper" src={staticFile("voice/problem-1.wav")} from={20} />
        <Audio name="Health literacy" src={staticFile("voice/problem-2.wav")} from={253} />
        <Audio name="Blood from strangers" src={staticFile("voice/problem-3.wav")} from={421} />
      </Track>
      <Track name="Captions">
        <Subtitle from={20} durationInFrames={122}>
          In Bangladesh, a family’s medical history lives in a drawer of paper.
        </Subtitle>
        <Subtitle from={142} durationInFrames={100}>
          Files get lost, and tests get repeated.
        </Subtitle>
        <Subtitle from={253} durationInFrames={110}>
          Four in ten chronic-disease patients have limited health literacy.
        </Subtitle>
        <Subtitle from={363} durationInFrames={47}>
          Doses get missed.
        </Subtitle>
        <Subtitle from={421} durationInFrames={93}>
          And when blood is needed, families turn to strangers.
        </Subtitle>
      </Track>
    </>
  );
};

export const Problem = Interactive.create({
  Component: ProblemInner,
  layout: "absolute-fill",
  schema: {},
});
