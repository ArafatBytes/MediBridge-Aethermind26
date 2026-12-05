import { Audio } from "@remotion/media";
import { Download, Pill, Stethoscope } from "lucide-react";
import type React from "react";
import { Interactive, Track, interpolate, staticFile, useCurrentFrame, type InteractivitySchema } from "remotion";
import { SANS, SERIF } from "../fonts";
import { Backdrop } from "../components/Backdrop";
import { Bubble, Card, Chip, Subtitle } from "../components/Bits";
import { Mascot } from "../components/Mascot";
import { Eyebrow, Headline, Lede } from "../components/Type";

/* One step of the pipeline that turns a paper into an explanation. */
type StepProps = {
  readonly number: string;
  readonly title: string;
  readonly line: string;
  /** The language-model step is drawn in amber; the team's own steps in teal. */
  readonly model?: boolean;
  readonly style?: React.CSSProperties;
};

const StepInner = ({ number, title, line, model = false, style }: StepProps) => (
  <Card
    style={{
      width: 300,
      height: 216,
      padding: "24px 26px",
      background: model ? "#fdf1dc" : "rgba(255, 255, 255, 0.94)",
      border: model ? "2px solid #d97706" : "1.5px solid rgba(11, 94, 94, 0.14)",
      ...style,
    }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
      <span
        style={{
          display: "grid",
          placeItems: "center",
          width: 52,
          height: 52,
          borderRadius: 99,
          background: model ? "#d97706" : "#0b5e5e",
          color: "#ffffff",
          fontFamily: SANS,
          fontSize: 28,
          fontWeight: 700,
        }}
      >
        {number}
      </span>
      <span style={{ fontFamily: SERIF, fontSize: 50, lineHeight: 1, color: "#0d1c1c" }}>{title}</span>
    </div>
    <div style={{ marginTop: 16, fontFamily: SANS, fontSize: 27, lineHeight: 1.3, color: "#4f5f5c" }}>{line}</div>
  </Card>
);

const Step = Interactive.create({
  Component: StepInner,
  layout: "none",
  schema: {
    number: { type: "string", default: "1", description: "Number" },
    title: { type: "string", default: "", description: "Step" },
    line: { type: "string", default: "", description: "What happens" },
    model: { type: "boolean", default: false, description: "Language-model step" },
  } as const satisfies InteractivitySchema,
});

/** How the product stays safe: rules and official data first, the language model last. */
const TrustInner = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <Backdrop tone="dawn" />

      <Eyebrow name="Section" from={8} style={{ position: "absolute", left: 120, top: 92 }}>
        07 · Safe by design
      </Eyebrow>
      <Headline name="Headline" from={20} accent="The AI only puts it into words." style={{ position: "absolute", left: 120, top: 144, width: 1180, fontSize: 82 }}>
        {`Rules decide what is true.
The AI only puts it into words.`}
      </Headline>

      <Mascot name="Doel" pose="look" size={270} from={120} flip style={{ position: "absolute", left: 1590, top: 150 }} />
      <Bubble
        name="Doel: cite or decline"
        from={166}
        style={{ position: "absolute", left: 1206, top: 56, fontSize: 32, borderRadius: "30px 30px 8px 30px", transformOrigin: "100% 100%" }}
      >
        I cite a fact, or I decline.
      </Bubble>

      <Step name="Step 1" from={24} number="1" title="Ingest" line="Read the paper: a photo, a scan or a PDF" style={{ position: "absolute", left: 120, top: 440 }} />
      <Step name="Step 2" from={40} number="2" title="Structure" line="One record format for every document" style={{ position: "absolute", left: 444, top: 440 }} />
      <Step name="Step 3" from={56} number="3" title="Ground" line="The drug registry and reference ranges" style={{ position: "absolute", left: 768, top: 440 }} />
      <Step name="Step 4" from={72} number="4" title="Reason" line="Fixed rules for flags, reminders and matching" style={{ position: "absolute", left: 1092, top: 440 }} />
      <Step name="Step 5" from={114} number="5" title="Explain" line="Plain Bangla, by text and voice" model style={{ position: "absolute", left: 1416, top: 440 }} />

      <Interactive.Div
        name="Bracket: our own steps"
        from={84}
        style={{
          position: "absolute",
          left: 120,
          top: 672,
          width: 1272,
          paddingTop: 14,
          borderTop: "5px solid #0b5e5e",
          fontFamily: "Geist, sans-serif",
          fontSize: 30,
          fontWeight: 600,
          color: "#0b4f4f",
          opacity: interpolate(frame, [84, 100], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}
      >
        Steps 1 to 4: our own code, official data and fixed rules
      </Interactive.Div>
      <Interactive.Div
        name="Bracket: the model"
        from={150}
        style={{
          position: "absolute",
          left: 1416,
          top: 672,
          width: 300,
          paddingTop: 14,
          borderTop: "5px solid #d97706",
          fontFamily: "Geist, sans-serif",
          fontSize: 30,
          fontWeight: 600,
          lineHeight: 1.25,
          color: "#a14a07",
          opacity: interpolate(frame, [150, 166], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}
      >
        The language model: cite a fact, or decline
      </Interactive.Div>

      <div style={{ position: "absolute", left: 120, top: 812, display: "flex", gap: 18 }}>
        <Chip name="Never diagnoses" from={256} tint="#b91c1c" icon={<Stethoscope size={30} />}>
          Never diagnoses
        </Chip>
        <Chip name="Never changes a dose" from={310} tint="#a14a07" icon={<Pill size={30} />}>
          Never changes a dose
        </Chip>
        <Chip name="Your records" from={348} tint="#0b5e5e" icon={<Download size={30} />}>
          Your records stay yours
        </Chip>
      </div>
      <Lede name="Promises in detail" from={366} style={{ position: "absolute", left: 124, top: 912, fontSize: 28 }}>
        Export or delete them at any time. Family reminders only with consent.
      </Lede>

      <Track name="Voice">
        <Audio name="Rules decide" src={staticFile("voice/trust-1.wav")} from={20} />
        <Audio name="Doel never diagnoses" src={staticFile("voice/trust-2.wav")} from={250} />
      </Track>
      <Track name="Captions">
        <Subtitle from={20} durationInFrames={90}>
          Rules and official data decide what is true.
        </Subtitle>
        <Subtitle from={110} durationInFrames={129}>
          The AI only puts it into words, and must cite a fact or decline.
        </Subtitle>
        <Subtitle from={250} durationInFrames={92}>
          Doel never diagnoses, never changes a dose,
        </Subtitle>
        <Subtitle from={342} durationInFrames={64}>
          and your records always stay yours.
        </Subtitle>
      </Track>
    </>
  );
};

export const Trust = Interactive.create({
  Component: TrustInner,
  layout: "absolute-fill",
  schema: {},
});
