import { Audio } from "@remotion/media";
import { BadgeCheck, Circle, Diamond, Link2, Square, Triangle, TriangleAlert } from "lucide-react";
import { Easing, Interactive, Track, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Backdrop } from "../components/Backdrop";
import { Chip, Subtitle, Tag } from "../components/Bits";
import { Phone } from "../components/Phone";
import { Eyebrow, Headline, Lede } from "../components/Type";

/** Module 1: paper in, one visual timeline out. */
const TimelineInner = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <Backdrop tone="dawn" />

      <Eyebrow name="Section" from={8} style={{ position: "absolute", left: 120, top: 92 }}>
        01 · Health Timeline
      </Eyebrow>
      <Headline name="Headline" from={20} accent="one timeline." style={{ position: "absolute", left: 120, top: 144, width: 760, fontSize: 86 }}>
        Every paper becomes a point on one timeline.
      </Headline>
      <Lede name="Lede" from={56} style={{ position: "absolute", left: 120, top: 458, width: 700, fontSize: 38 }}>
        A photo, a scan or a PDF. In date order, for the whole family.
      </Lede>

      <div style={{ position: "absolute", left: 120, top: 606, width: 780, display: "flex", flexWrap: "wrap", gap: 16 }}>
        <Chip name="Shape: prescription" from={215} compact tint="#0f766e" icon={<Circle size={22} fill="currentColor" />}>
          Prescription
        </Chip>
        <Chip name="Shape: lab report" from={227} compact tint="#d97706" icon={<Square size={22} fill="currentColor" />}>
          Lab report
        </Chip>
        <Chip name="Shape: hospital stay" from={239} compact tint="#b91c1c" icon={<Diamond size={22} fill="currentColor" />}>
          Hospital stay
        </Chip>
        <Chip name="Shape: vaccine" from={251} compact tint="#1d4ed8" icon={<Triangle size={22} fill="currentColor" />}>
          Vaccine or donation
        </Chip>
        <Chip name="Linked records" from={297} compact tint="#64748b" icon={<Link2 size={24} />}>
          Linked records
        </Chip>
        <Chip name="Registry" from={372} compact tint="#0b5e5e" icon={<BadgeCheck size={26} />}>
          Checked against the drug registry
        </Chip>
        <Chip name="Flags" from={459} compact tint="#b91c1c" icon={<TriangleAlert size={24} />}>
          Abnormal values flagged
        </Chip>
      </div>

      {/* Left phone: adding a paper, then the prescription with registry-verified medicines. */}
      <Phone
        name="Phone: add a paper"
        from={24}
        durationInFrames={350}
        src={staticFile("screens/add.png")}
        screenWidth={352}
        style={{ position: "absolute", left: 930, top: 122 }}
      />
      <Phone
        name="Phone: prescription"
        from={356}
        src={staticFile("screens/record-rx-full.png")}
        dock={staticFile("screens/record-rx-full-dock.png")}
        screenWidth={352}
        scroll={interpolate(frame, [372, 470], [0, 540], {
          easing: Easing.bezier(0.45, 0, 0.2, 1),
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
        style={{ position: "absolute", left: 930, top: 122 }}
      />
      <Tag name="Label: add" from={34} durationInFrames={322} style={{ position: "absolute", left: 1010, top: 64 }}>
        Start with a photo
      </Tag>
      <Tag name="Label: registry" from={362} style={{ position: "absolute", left: 1014, top: 64 }}>
        Registry verified
      </Tag>

      {/* Right phone: the timeline itself, then the lab report with its flags. */}
      <Phone
        name="Phone: timeline"
        from={96}
        durationInFrames={372}
        src={staticFile("screens/timeline-full.png")}
        dock={staticFile("screens/timeline-full-dock.png")}
        screenWidth={352}
        scroll={interpolate(frame, [205, 300, 350, 440], [0, 330, 330, 1290], {
          easing: [Easing.bezier(0.45, 0, 0.2, 1), Easing.linear, Easing.bezier(0.45, 0, 0.2, 1)],
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
        style={{ position: "absolute", left: 1372, top: 156 }}
      />
      <Phone
        name="Phone: lab report"
        from={452}
        src={staticFile("screens/record.png")}
        screenWidth={352}
        style={{ position: "absolute", left: 1372, top: 156 }}
      />
      <Tag name="Label: timeline" from={106} durationInFrames={350} style={{ position: "absolute", left: 1466, top: 98 }}>
        Family timeline
      </Tag>
      <Tag name="Label: flags" from={458} style={{ position: "absolute", left: 1502, top: 98 }}>
        Flagged
      </Tag>

      <Track name="Voice">
        <Audio name="Start with a photo" src={staticFile("voice/timeline-1.wav")} from={20} />
        <Audio name="Shape and colour" src={staticFile("voice/timeline-2.wav")} from={215} />
        <Audio name="Registry and flags" src={staticFile("voice/timeline-3.wav")} from={358} />
      </Track>
      <Track name="Captions">
        <Subtitle from={20} durationInFrames={46}>
          Start with a photo.
        </Subtitle>
        <Subtitle from={66} durationInFrames={62}>
          Any prescription or lab report becomes
        </Subtitle>
        <Subtitle from={128} durationInFrames={76}>
          a point on one visual health timeline.
        </Subtitle>
        <Subtitle from={215} durationInFrames={80}>
          Every record type has its own shape and colour,
        </Subtitle>
        <Subtitle from={295} durationInFrames={52}>
          and related records are linked.
        </Subtitle>
        <Subtitle from={358} durationInFrames={94}>
          Medicines are checked against the national drug registry,
        </Subtitle>
        <Subtitle from={452} durationInFrames={62}>
          and abnormal values are flagged.
        </Subtitle>
      </Track>
    </>
  );
};

export const Timeline = Interactive.create({
  Component: TimelineInner,
  layout: "absolute-fill",
  schema: {},
});
