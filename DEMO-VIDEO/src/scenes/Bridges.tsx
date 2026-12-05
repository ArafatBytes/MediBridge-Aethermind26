import { Audio } from "@remotion/media";
import { FileText, HeartHandshake, MessageCircleHeart, Milestone, ScrollText, User } from "lucide-react";
import type React from "react";
import { Easing, Interactive, Track, interpolate, staticFile, useCurrentFrame, type InteractivitySchema } from "remotion";
import { SANS, SERIF } from "../fonts";
import { Backdrop } from "../components/Backdrop";
import { Card, Subtitle } from "../components/Bits";
import { Mascot } from "../components/Mascot";
import { Eyebrow, Headline } from "../components/Type";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/* One bridge: where a family starts, the span, and where MediBridge takes them. */
type BridgeProps = {
  readonly title: string;
  readonly before: string;
  readonly after: string;
  readonly color?: string;
  readonly startIcon?: React.ReactNode;
  readonly endIcon?: React.ReactNode;
  readonly style?: React.CSSProperties;
};

const BridgeInner = ({ title, before, after, color = "#0b5e5e", startIcon, endIcon, style }: BridgeProps) => {
  const frame = useCurrentFrame();
  const drawn = interpolate(frame, [10, 44], [1, 0], { easing: Easing.bezier(0.45, 0, 0.2, 1), ...clamp });
  const cables = [0.2, 0.35, 0.5, 0.65, 0.8];
  return (
    <Card style={{ width: 530, height: 560, padding: "38px 40px", ...style }}>
      <div style={{ fontFamily: SERIF, fontSize: 50, lineHeight: 1.05, letterSpacing: "-0.01em", color: "#0d1c1c", whiteSpace: "nowrap" }}>{title}</div>

      <div style={{ position: "relative", marginTop: 26, height: 170 }}>
        <svg width={450} height={170} viewBox="0 0 450 170" style={{ position: "absolute", left: 0, top: 0 }}>
          {/* The arch, then its deck and cables, drawn from the near bank to the far one. */}
          <path d="M 44 118 Q 225 -30 406 118" fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={drawn} />
          <path d="M 44 118 L 406 118" fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={drawn} />
          {cables.map((t) => {
            const x = 44 + 362 * t;
            const y = 118 - 148 * 2 * t * (1 - t);
            return (
              <line
                key={t}
                x1={x}
                y1={118}
                x2={x}
                y2={y}
                stroke={color}
                strokeWidth={3.5}
                strokeLinecap="round"
                opacity={interpolate(frame, [14 + t * 30, 22 + t * 30], [0, 0.55], clamp)}
              />
            );
          })}
        </svg>
        <div style={{ position: "absolute", left: 0, top: 94, width: 64, height: 64, borderRadius: 99, display: "grid", placeItems: "center", background: "#e8ecee", color: "#4f5f5c" }}>
          {startIcon}
        </div>
        <div
          style={{
            position: "absolute",
            left: 386,
            top: 94,
            width: 64,
            height: 64,
            borderRadius: 99,
            display: "grid",
            placeItems: "center",
            background: color,
            color: "#ffffff",
            scale: interpolate(frame, [40, 56], [0, 1], { easing: Easing.spring({ damping: 12, stiffness: 140, mass: 0.7 }), output: "perceptual-scale", ...clamp }),
          }}
        >
          {endIcon}
        </div>
      </div>

      <div style={{ marginTop: 22, fontFamily: SANS, fontSize: 21, fontWeight: 600, letterSpacing: "0.16em", textTransform: "uppercase", color: "#4f5f5c" }}>From</div>
      <div style={{ fontFamily: SANS, fontSize: 30, lineHeight: 1.3, color: "#4f5f5c" }}>{before}</div>
      <div
        style={{
          opacity: interpolate(frame, [42, 56], [0, 1], clamp),
          translate: interpolate(frame, [42, 60], ["0px 14px", "0px 0px"], { easing: Easing.bezier(0.16, 1, 0.3, 1), ...clamp }),
        }}
      >
        <div style={{ marginTop: 16, fontFamily: SANS, fontSize: 21, fontWeight: 600, letterSpacing: "0.16em", textTransform: "uppercase", color }}>To</div>
        <div style={{ fontFamily: SANS, fontSize: 32, fontWeight: 600, lineHeight: 1.28, color: "#0d1c1c" }}>{after}</div>
      </div>
    </Card>
  );
};

const Bridge = Interactive.create({
  Component: BridgeInner,
  layout: "none",
  schema: {
    title: { type: "string", default: "", description: "Bridge" },
    before: { type: "string", default: "", description: "From" },
    after: { type: "string", default: "", description: "To" },
    color: { type: "color", default: "#0b5e5e", description: "Colour" },
  } as const satisfies InteractivitySchema,
});

/** The three gaps in the product's name. */
const BridgesInner = () => {
  return (
    <>
      <Backdrop tone="dawn" />

      <Eyebrow name="Section" from={8} style={{ position: "absolute", left: 120, top: 92 }}>
        The name is the product
      </Eyebrow>
      <Headline name="Headline" from={20} accent="three bridges" style={{ position: "absolute", left: 120, top: 144, width: 1300, fontSize: 92 }}>
        MediBridge builds three bridges.
      </Headline>
      <Mascot name="Doel" pose="look" size={250} from={30} flip style={{ position: "absolute", left: 1590, top: 58 }} />

      <Bridge
        name="Bridge: paper to timeline"
        from={84}
        title="Paper to timeline"
        before="A drawer of files that gets lost"
        after="One record the patient owns and can carry anywhere"
        color="#0b5e5e"
        startIcon={<FileText size={32} />}
        endIcon={<Milestone size={32} />}
        style={{ position: "absolute", left: 120, top: 330 }}
      />
      <Bridge
        name="Bridge: jargon to understanding"
        from={148}
        title="Jargon to understanding"
        before="Prescriptions many people cannot read"
        after="Plain Bangla, voice and pictures"
        color="#a14a07"
        startIcon={<ScrollText size={32} />}
        endIcon={<MessageCircleHeart size={32} />}
        style={{ position: "absolute", left: 695, top: 330 }}
      />
      <Bridge
        name="Bridge: alone to together"
        from={213}
        title="Alone to together"
        before="Each person managing alone"
        after="A family caring together, with donors and hospitals close"
        color="#1d4ed8"
        startIcon={<User size={32} />}
        endIcon={<HeartHandshake size={32} />}
        style={{ position: "absolute", left: 1270, top: 330 }}
      />

      <Track name="Voice">
        <Audio name="Three bridges" src={staticFile("voice/bridges-1.wav")} from={20} />
      </Track>
      <Track name="Captions">
        <Subtitle from={20} durationInFrames={62}>
          MediBridge builds three bridges:
        </Subtitle>
        <Subtitle from={82} durationInFrames={64}>
          from paper to a timeline,
        </Subtitle>
        <Subtitle from={146} durationInFrames={65}>
          from jargon to understanding,
        </Subtitle>
        <Subtitle from={211} durationInFrames={92}>
          and from coping alone to a family caring together.
        </Subtitle>
      </Track>
    </>
  );
};

export const Bridges = Interactive.create({
  Component: BridgesInner,
  layout: "absolute-fill",
  schema: {},
});
