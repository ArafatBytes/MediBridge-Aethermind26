import { Audio } from "@remotion/media";
import { BellRing, Check, CheckCheck, HeartPulse, TriangleAlert } from "lucide-react";
import type React from "react";
import { Easing, Interactive, Track, interpolate, staticFile, useCurrentFrame, type InteractivitySchema } from "remotion";
import { Backdrop } from "../components/Backdrop";
import { Chip, Subtitle, Tag } from "../components/Bits";
import { Mascot } from "../components/Mascot";
import { Phone } from "../components/Phone";
import { Eyebrow, Headline } from "../components/Type";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/* A message that travels from one phone to the other. */
type SignalProps = { readonly children?: React.ReactNode; readonly color?: string; readonly style?: React.CSSProperties };

const SignalInner = ({ children, color = "#0b5e5e", style }: SignalProps) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ width: 76, height: 76, ...style }}>
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "grid",
          placeItems: "center",
          borderRadius: 99,
          background: color,
          color: "#ffffff",
          boxShadow: "0 16px 30px -12px rgba(13, 28, 28, 0.55), 0 0 0 8px rgba(255, 255, 255, 0.85)",
          opacity: interpolate(frame, [0, 6, 52, 62], [0, 1, 1, 0], clamp),
          scale: interpolate(frame, [0, 14], [0.3, 1], { easing: Easing.spring({ damping: 12, stiffness: 140, mass: 0.7 }), output: "perceptual-scale", ...clamp }),
          translate: interpolate(frame, [4, 40], ["-70px 0px", "70px 0px"], { easing: Easing.bezier(0.45, 0, 0.2, 1), ...clamp }),
        }}
      >
        {children}
      </div>
    </div>
  );
};

const Signal = Interactive.create({
  Component: SignalInner,
  layout: "none",
  schema: { color: { type: "color", default: "#0b5e5e", description: "Colour" } } as const satisfies InteractivitySchema,
});

/** Modules 2 to 4: reminders, the tick list, the carer's view and hereditary reminders. */
const FamilyInner = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <Backdrop tone="dawn" />

      {/* Abba's own phone, in Simple Mode. */}
      <Phone
        name="Phone: Abba"
        from={10}
        src={staticFile("screens/home-simple-full.png")}
        screenWidth={352}
        scroll={interpolate(frame, [40, 110], [0, 250], {
          easing: Easing.bezier(0.45, 0, 0.2, 1),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
        style={{ position: "absolute", left: 120, top: 126 }}
      />
      <Tag name="Label: Abba" from={22} style={{ position: "absolute", left: 172, top: 66 }}>
        Abba, 68 · back home
      </Tag>

      {/* Rima's phone: the carer's view of the same family. */}
      <Phone
        name="Phone: Rima"
        from={24}
        src={staticFile("screens/family-full.png")}
        dock={staticFile("screens/family-full-dock.png")}
        screenWidth={352}
        scroll={interpolate(frame, [96, 170, 300, 340, 384, 440], [0, 990, 990, 400, 400, 2400], {
          easing: [
            Easing.bezier(0.45, 0, 0.2, 1),
            Easing.linear,
            Easing.bezier(0.45, 0, 0.2, 1),
            Easing.linear,
            Easing.bezier(0.45, 0, 0.2, 1),
          ],
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
        style={{ position: "absolute", left: 610, top: 126 }}
      />
      <Tag name="Label: Rima" from={36} style={{ position: "absolute", left: 664, top: 66 }}>
        Rima · in Dhaka
      </Tag>

      <Signal name="Signal: dose taken" from={236} durationInFrames={64} color="#0b5e5e" style={{ position: "absolute", left: 516, top: 440 }}>
        <Check size={40} strokeWidth={3} />
      </Signal>
      <Signal name="Signal: dose missed" from={316} durationInFrames={64} color="#b91c1c" style={{ position: "absolute", left: 516, top: 440 }}>
        <TriangleAlert size={38} />
      </Signal>

      <Eyebrow name="Section" from={8} style={{ position: "absolute", left: 1076, top: 92 }}>
        03 · Medicines and family care
      </Eyebrow>
      <Headline name="Headline" from={20} accent="near or far." style={{ position: "absolute", left: 1076, top: 144, width: 760, fontSize: 80 }}>
        Looking after parents and children, near or far.
      </Headline>

      <div style={{ position: "absolute", left: 1076, top: 352, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 16 }}>
        <Chip name="Reminders" from={26} tint="#a14a07" icon={<BellRing size={30} />}>
          A reminder at every dose time
        </Chip>
        <Chip name="Tick list" from={100} tint="#0b5e5e" icon={<CheckCheck size={30} />}>
          A tick for each dose taken
        </Chip>
        <Chip name="Missed dose" from={316} tint="#b91c1c" icon={<TriangleAlert size={28} />}>
          An alert if a dose is missed
        </Chip>
        <Chip name="Hereditary" from={396} tint="#1d4ed8" icon={<HeartPulse size={30} />}>
          Hereditary reminders, with consent
        </Chip>
      </div>
      <Mascot name="Doel" pose="happy" size={176} from={120} style={{ position: "absolute", left: 1612, top: 770 }} />

      <Track name="Voice">
        <Audio name="Reminders" src={staticFile("voice/family-1.wav")} from={20} />
        <Audio name="A daughter in Dhaka" src={staticFile("voice/family-2.wav")} from={180} />
        <Audio name="Hereditary" src={staticFile("voice/family-3.wav")} from={389} />
      </Track>
      <Track name="Captions">
        <Subtitle from={20} durationInFrames={74}>
          Reminders arrive at every dose time,
        </Subtitle>
        <Subtitle from={94} durationInFrames={75}>
          and each dose is ticked off as it is taken.
        </Subtitle>
        <Subtitle from={180} durationInFrames={52}>
          So a daughter in Dhaka can see
        </Subtitle>
        <Subtitle from={232} durationInFrames={76}>
          that her father back home took his medicine,
        </Subtitle>
        <Subtitle from={308} durationInFrames={70}>
          and she is alerted if a dose is missed.
        </Subtitle>
        <Subtitle from={389} durationInFrames={78}>
          With consent, family links also prompt relatives
        </Subtitle>
        <Subtitle from={467} durationInFrames={81}>
          to screen for hereditary conditions.
        </Subtitle>
      </Track>
    </>
  );
};

export const Family = Interactive.create({
  Component: FamilyInner,
  layout: "absolute-fill",
  schema: {},
});
