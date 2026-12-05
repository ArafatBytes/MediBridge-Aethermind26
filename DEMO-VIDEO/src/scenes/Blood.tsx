import { Audio } from "@remotion/media";
import { BadgeCheck, CalendarCheck, CircleSlash, HeartHandshake, History, MapPin, ShieldCheck } from "lucide-react";
import { Easing, Interactive, Track, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Backdrop } from "../components/Backdrop";
import { Chip, Subtitle, Tag } from "../components/Bits";
import { Mascot } from "../components/Mascot";
import { Phone } from "../components/Phone";
import { Eyebrow, Headline, Lede } from "../components/Type";

/** Module 6: Blood Bridge. A request, ranked donors, and a card that says where the blood comes from. */
const BloodInner = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <Backdrop tone="dawn" />

      <Eyebrow name="Section" from={8} style={{ position: "absolute", left: 120, top: 92 }}>
        04 · Blood Bridge
      </Eyebrow>
      <Headline name="Headline" from={20} accent="trace." style={{ position: "absolute", left: 120, top: 144, width: 700, fontSize: 92 }}>
        Donors you can trace.
      </Headline>
      <Lede name="Lede" from={48} style={{ position: "absolute", left: 120, top: 280, width: 720, fontSize: 38 }}>
        A request takes under a minute.
      </Lede>
      <Mascot name="Doel" pose="front" size={270} from={60} style={{ position: "absolute", left: 664, top: 600 }} />

      <Lede name="Ranked by" from={126} style={{ position: "absolute", left: 120, top: 396, fontSize: 28, fontWeight: 600, letterSpacing: "0.16em", textTransform: "uppercase" }}>
        Ranked by
      </Lede>
      <div style={{ position: "absolute", left: 120, top: 446, display: "flex", gap: 14 }}>
        <Chip name="Rank: distance" from={136} compact tint="#0b5e5e" icon={<MapPin size={24} />}>
          Distance
        </Chip>
        <Chip name="Rank: eligibility" from={164} compact tint="#0b5e5e" icon={<CalendarCheck size={24} />}>
          Eligibility
        </Chip>
        <Chip name="Rank: reliability" from={198} compact tint="#0b5e5e" icon={<ShieldCheck size={24} />}>
          Reliability
        </Chip>
      </div>

      <div style={{ position: "absolute", left: 120, top: 548, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 16 }}>
        <Chip name="Verified group" from={280} tint="#b91c1c" icon={<BadgeCheck size={30} />}>
          Verified blood group
        </Chip>
        <Chip name="Donation history" from={324} tint="#1d4ed8" icon={<History size={30} />}>
          Donation history
        </Chip>
        <Chip name="Always free" from={378} tint="#0b5e5e" icon={<HeartHandshake size={30} />}>
          Always free
        </Chip>
        <Chip name="No money" from={410} tint="#4f5f5c" icon={<CircleSlash size={30} />}>
          No money changes hands
        </Chip>
      </div>

      {/* The family asking for blood. */}
      <Phone
        name="Phone: request and donors"
        from={12}
        src={staticFile("screens/blood-donors-full.png")}
        dock={staticFile("screens/blood-donors-full-dock.png")}
        screenWidth={352}
        scroll={interpolate(frame, [56, 104, 112, 156, 166, 220, 250, 330, 372, 430], [0, 1010, 1010, 2380, 2380, 2930, 2930, 3270, 3270, 4546], {
          easing: [
            Easing.bezier(0.45, 0, 0.2, 1),
            Easing.linear,
            Easing.bezier(0.45, 0, 0.2, 1),
            Easing.linear,
            Easing.bezier(0.45, 0, 0.2, 1),
            Easing.linear,
            Easing.bezier(0.45, 0, 0.2, 1),
            Easing.linear,
            Easing.bezier(0.45, 0, 0.2, 1),
          ],
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
        style={{ position: "absolute", left: 960, top: 122 }}
      />
      <Tag name="Label: request" from={24} style={{ position: "absolute", left: 1028, top: 64 }}>
        A family’s request
      </Tag>

      {/* The donor's side: what her card shows. */}
      <Phone
        name="Phone: donor card"
        from={236}
        src={staticFile("screens/blood-donor-full.png")}
        dock={staticFile("screens/blood-donor-full-dock.png")}
        screenWidth={352}
        scroll={interpolate(frame, [236, 332, 400], [2520, 2520, 3630], {
          easing: [Easing.linear, Easing.bezier(0.45, 0, 0.2, 1)],
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })}
        style={{ position: "absolute", left: 1400, top: 156 }}
      />
      <Tag name="Label: donor" from={248} style={{ position: "absolute", left: 1462, top: 98 }}>
        The donor’s card
      </Tag>

      <Track name="Voice">
        <Audio name="Ranked donors" src={staticFile("voice/blood-1.wav")} from={20} />
        <Audio name="Donor card" src={staticFile("voice/blood-2.wav")} from={241} />
      </Track>
      <Track name="Captions">
        <Subtitle from={20} durationInFrames={90}>
          When blood is needed, Blood Bridge ranks compatible donors
        </Subtitle>
        <Subtitle from={110} durationInFrames={120}>
          nearby by distance, eligibility and reliability.
        </Subtitle>
        <Subtitle from={241} durationInFrames={122}>
          Every donor card shows a verified blood group and donation history.
        </Subtitle>
        <Subtitle from={370} durationInFrames={103}>
          It is always free, and no money ever changes hands.
        </Subtitle>
      </Track>
    </>
  );
};

export const Blood = Interactive.create({
  Component: BloodInner,
  layout: "absolute-fill",
  schema: {},
});
