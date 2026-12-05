import { Audio } from "@remotion/media";
import { FileText, Pill, QrCode } from "lucide-react";
import type React from "react";
import { Easing, Img, Interactive, Track, interpolate, staticFile, useCurrentFrame, type InteractivitySchema } from "remotion";
import { SANS, SERIF } from "../fonts";
import { Backdrop } from "../components/Backdrop";
import { Card, Chip, Subtitle, Tag } from "../components/Bits";
import { Phone } from "../components/Phone";
import { Eyebrow, Headline } from "../components/Type";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/* A module shown as one of Doel's illustrations, with its name and a line about it. */
type ModuleProps = {
  readonly art: string;
  readonly title: string;
  readonly line: string;
  /** A short status, such as "Free for everyone". */
  readonly status: string;
  readonly statusColor?: string;
  readonly style?: React.CSSProperties;
};

const ModuleInner = ({ art, title, line, status, statusColor = "#0b5e5e", style }: ModuleProps) => (
  <Card style={{ width: 530, height: 600, padding: 22, ...style }}>
    <div style={{ position: "relative", height: 330, borderRadius: 24, overflow: "hidden" }}>
      <Img src={art} showInTimeline={false} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 30%" }} />
      <div
        style={{
          position: "absolute",
          left: 16,
          top: 16,
          padding: "7px 18px",
          borderRadius: 99,
          background: statusColor,
          color: "#ffffff",
          fontFamily: SANS,
          fontSize: 23,
          fontWeight: 600,
        }}
      >
        {status}
      </div>
    </div>
    <div style={{ padding: "22px 14px 0" }}>
      <div style={{ fontFamily: SERIF, fontSize: 54, lineHeight: 1.05, color: "#0d1c1c" }}>{title}</div>
      <div style={{ marginTop: 12, fontFamily: SANS, fontSize: 29, lineHeight: 1.34, color: "#4f5f5c" }}>{line}</div>
    </div>
  </Card>
);

const Module = Interactive.create({
  Component: ModuleInner,
  layout: "none",
  schema: {
    art: { type: "asset", default: "", description: "Illustration" },
    title: { type: "string", default: "", description: "Name" },
    line: { type: "string", default: "", description: "What it does" },
    status: { type: "string", default: "", description: "Status" },
    statusColor: { type: "color", default: "#0b5e5e", description: "Status colour" },
  } as const satisfies InteractivitySchema,
});

/** The Bridge Pack, then the smaller modules around it. */
const MoreInner = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <Backdrop tone="dawn" />

      {/* Part one: the Bridge Pack. It clears the stage before the three cards arrive. */}
      <Interactive.Div
        name="Bridge Pack"
        durationInFrames={300}
        style={{
          position: "absolute",
          inset: 0,
          opacity: interpolate(frame, [282, 298], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}
      >
        <Eyebrow name="Section" from={8} style={{ position: "absolute", left: 120, top: 92 }}>
          05 · Bridge Pack
        </Eyebrow>
        <Headline name="Headline" from={20} accent="on one page." style={{ position: "absolute", left: 120, top: 144, width: 760, fontSize: 88 }}>
          The whole history, on one page.
        </Headline>

        <div style={{ position: "absolute", left: 120, top: 420, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 20 }}>
          <Chip name="For a new doctor" from={76} tint="#0b5e5e" icon={<FileText size={30} />}>
            For a new doctor, here or abroad
          </Chip>
          <Chip name="Generic names" from={150} tint="#a14a07" icon={<Pill size={30} />}>
            Every brand with its generic name
          </Chip>
          <Chip name="QR code" from={234} tint="#1d4ed8" icon={<QrCode size={30} />}>
            Shared by QR code, or a link that expires
          </Chip>
        </div>

        <Phone
          name="Phone: Bridge Pack"
          from={14}
          src={staticFile("screens/bridge-pack-full.png")}
          dock={staticFile("screens/bridge-pack-full-dock.png")}
          screenWidth={352}
          scroll={interpolate(frame, [70, 128, 146, 214], [140, 470, 470, 1700], {
            easing: [Easing.bezier(0.45, 0, 0.2, 1), Easing.linear, Easing.bezier(0.45, 0, 0.2, 1)],
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })}
          style={{ position: "absolute", left: 930, top: 122 }}
        />
        <Tag name="Label: family" from={26} style={{ position: "absolute", left: 1000, top: 64 }}>
          The family’s phone
        </Tag>

        <Phone
          name="Phone: what the doctor sees"
          from={226}
          src={staticFile("screens/shared-pack-full.png")}
          screenWidth={352}
          style={{ position: "absolute", left: 1372, top: 156 }}
        />
        <Tag name="Label: doctor" from={238} style={{ position: "absolute", left: 1418, top: 98 }}>
          What the doctor sees
        </Tag>
      </Interactive.Div>

      {/* Part two: three more modules. */}
      <Eyebrow name="Section: more" from={292} style={{ position: "absolute", left: 120, top: 92 }}>
        And around the timeline
      </Eyebrow>
      <Card name="Emergency card" from={298} style={{ position: "absolute", left: 120, top: 190, width: 530, height: 600, padding: 22 }}>
        <div style={{ height: 330, borderRadius: 24, padding: "26px 30px", boxSizing: "border-box", background: "linear-gradient(150deg, #b91c1c, #7c2d12)", color: "#ffffff" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: "0.16em", textTransform: "uppercase", opacity: 0.85 }}>Emergency card</div>
              <div style={{ marginTop: 6, fontFamily: SERIF, fontSize: 92, lineHeight: 1 }}>B+</div>
            </div>
            <span style={{ display: "grid", placeItems: "center", width: 112, height: 112, borderRadius: 20, background: "#ffffff", color: "#0d1c1c" }}>
              <QrCode size={88} strokeWidth={1.6} />
            </span>
          </div>
          <div style={{ marginTop: 14, fontSize: 26, lineHeight: 1.45 }}>
            Allergy: sulfa medicines
            <br />
            Conditions, medicines and contacts
          </div>
          <div
            style={{
              display: "inline-block",
              marginTop: 12,
              padding: "6px 18px",
              borderRadius: 99,
              background: "rgba(255, 255, 255, 0.2)",
              fontSize: 23,
              fontWeight: 600,
              opacity: interpolate(frame, [320, 334], [0, 1], clamp),
            }}
          >
            Free for everyone
          </div>
        </div>
        <div style={{ padding: "22px 14px 0" }}>
          <div style={{ fontFamily: SERIF, fontSize: 54, lineHeight: 1.05 }}>Emergency card</div>
          <div style={{ marginTop: 12, fontSize: 29, lineHeight: 1.34, color: "#4f5f5c" }}>A QR code for the lock screen: blood group, allergies and who to call.</div>
        </div>
      </Card>
      <Module
        name="Care Finder"
        from={350}
        art={staticFile("doel/art-care-finder.jpg")}
        title="Care Finder"
        line="The right hospital and doctor nearby, by specialty."
        status="Next in the build"
        statusColor="#0b5e5e"
        style={{ position: "absolute", left: 695, top: 190 }}
      />
      <Module
        name="Lessons"
        from={380}
        art={staticFile("doel/art-educator.jpg")}
        title="Lessons for living well"
        line="Short lessons for each condition, and food values for local food."
        status="Next in the build"
        statusColor="#a14a07"
        style={{ position: "absolute", left: 1270, top: 190 }}
      />

      <Track name="Voice">
        <Audio name="Bridge Pack" src={staticFile("voice/more-1.wav")} from={20} />
        <Audio name="And more" src={staticFile("voice/more-2.wav")} from={298} />
      </Track>
      <Track name="Captions">
        <Subtitle from={20} durationInFrames={52}>
          Travelling for treatment?
        </Subtitle>
        <Subtitle from={72} durationInFrames={73}>
          The Bridge Pack puts a whole history on one page,
        </Subtitle>
        <Subtitle from={145} durationInFrames={85}>
          with every brand mapped to its generic name,
        </Subtitle>
        <Subtitle from={230} durationInFrames={57}>
          shared by QR code.
        </Subtitle>
        <Subtitle from={298} durationInFrames={128}>
          Plus a free emergency card, a care finder, and lessons for living well.
        </Subtitle>
      </Track>
    </>
  );
};

export const More = Interactive.create({
  Component: MoreInner,
  layout: "absolute-fill",
  schema: {},
});
