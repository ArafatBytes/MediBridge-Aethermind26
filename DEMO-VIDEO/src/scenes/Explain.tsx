import { Audio } from "@remotion/media";
import { MessageCircleQuestion, Moon, Sun, Sunrise, Volume2 } from "lucide-react";
import type React from "react";
import { Easing, Interactive, Track, interpolate, staticFile, useCurrentFrame } from "remotion";
import { SANS, SERIF } from "../fonts";
import { Backdrop } from "../components/Backdrop";
import { Card, Chip, Subtitle, Tag } from "../components/Bits";
import { Mascot } from "../components/Mascot";
import { Phone } from "../components/Phone";
import { Eyebrow, Headline, Lede } from "../components/Type";

/** Bars that move like a voice, for as long as they are on screen. */
const Equaliser = () => {
  const frame = useCurrentFrame();
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 7, height: 70 }}>
      {Array.from({ length: 18 }, (_, bar) => {
        const level = 0.5 + 0.5 * Math.sin(frame / 3.1 + bar * 1.7) * Math.sin(frame / 7.3 + bar * 0.6);
        return <div key={bar} style={{ width: 9, height: 12 + level * 58, borderRadius: 9, background: "#0b5e5e", opacity: 0.35 + level * 0.65 }} />;
      })}
    </div>
  );
};

/** One time of day in a picture schedule. */
const Dose = ({ icon, label, count, color, soft }: { icon: React.ReactNode; label: string; count: string; color: string; soft: string }) => (
  <div style={{ width: 168, padding: "20px 0 18px", borderRadius: 24, background: soft, textAlign: "center", color }}>
    <div style={{ display: "grid", placeItems: "center" }}>{icon}</div>
    <div style={{ marginTop: 8, fontFamily: SANS, fontSize: 27, fontWeight: 600 }}>{label}</div>
    <div style={{ marginTop: 2, fontFamily: SERIF, fontSize: 46, lineHeight: 1.05 }}>{count}</div>
  </div>
);

/** Module 2: every document explained in plain Bangla, by text, voice and pictures. */
const ExplainInner = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <Backdrop tone="dawn" />

      <Phone
        name="Phone: explainer in Bangla"
        from={10}
        src={staticFile("screens/explain-bn-full.png")}
        dock={staticFile("screens/explain-bn-full-dock.png")}
        screenWidth={352}
        scroll={interpolate(frame, [56, 118, 200, 244, 292, 340], [0, 330, 330, 1470, 1470, 4120], {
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
        style={{ position: "absolute", left: 150, top: 122 }}
      />
      <Tag name="Label: phone" from={22} style={{ position: "absolute", left: 226, top: 64 }}>
        The real screen, in Bangla
      </Tag>

      <Eyebrow name="Section" from={8} style={{ position: "absolute", left: 640, top: 92 }}>
        02 · Plain-language explainer
      </Eyebrow>
      <Headline name="Headline" from={20} accent="plain Bangla," style={{ position: "absolute", left: 640, top: 144, width: 900, fontSize: 86 }}>
        Explained in plain Bangla, by text and voice.
      </Headline>
      <Mascot name="Doel explaining" pose="wink" size={280} from={50} style={{ position: "absolute", left: 1530, top: 96 }} />

      <Lede
        name="Bangla title"
        from={74}
        style={{ position: "absolute", left: 640, top: 356, fontFamily: "'Tiro Bangla', serif", fontSize: 54, color: "#0b5e5e" }}
      >
        আব্বার প্রেসক্রিপশন, সহজ বাংলায়
      </Lede>
      <Lede name="Bangla title in English" from={84} style={{ position: "absolute", left: 640, top: 438, fontSize: 30 }}>
        “Abba’s prescription, in plain Bangla”
      </Lede>

      <Card name="Read aloud" from={120} style={{ position: "absolute", left: 640, top: 528, width: 500, height: 290, padding: "30px 34px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <span style={{ display: "grid", placeItems: "center", width: 64, height: 64, borderRadius: 99, background: "#0b5e5e", color: "#ffffff" }}>
            <Volume2 size={34} />
          </span>
          <div style={{ fontSize: 38, fontWeight: 600 }}>Read aloud</div>
        </div>
        <div style={{ marginTop: 14, fontSize: 28, lineHeight: 1.32, color: "#4f5f5c" }}>One sentence at a time, for anyone who cannot read.</div>
        <div style={{ marginTop: 14 }}>
          <Equaliser />
        </div>
      </Card>

      <Card name="Picture schedule" from={208} style={{ position: "absolute", left: 1170, top: 528, width: 630, height: 290, padding: "26px 30px" }}>
        <div style={{ fontSize: 30, fontWeight: 600, color: "#4f5f5c" }}>Picture schedule · 1 + 0 + 1</div>
        <div style={{ marginTop: 16, display: "flex", gap: 18 }}>
          <Dose icon={<Sunrise size={48} />} label="Morning" count="1" color="#a14a07" soft="#fdf1dc" />
          <Dose icon={<Sun size={48} />} label="Midday" count="–" color="#4f5f5c" soft="#f0f4f3" />
          <Dose icon={<Moon size={48} />} label="Night" count="1" color="#1d4ed8" soft="#e8eefc" />
        </div>
      </Card>

      <Chip name="Questions" from={308} tint="#a14a07" icon={<MessageCircleQuestion size={30} />} style={{ position: "absolute", left: 640, top: 848 }}>
        Questions to ask the doctor
      </Chip>

      <Track name="Voice">
        <Audio name="Doel explains" src={staticFile("voice/explain-1.wav")} from={20} />
        <Audio name="Picture schedules" src={staticFile("voice/explain-2.wav")} from={203} />
      </Track>
      <Track name="Captions">
        <Subtitle from={20} durationInFrames={98}>
          Tap any record, and Doel explains it in plain Bangla,
        </Subtitle>
        <Subtitle from={118} durationInFrames={74}>
          read aloud sentence by sentence.
        </Subtitle>
        <Subtitle from={203} durationInFrames={98}>
          Picture schedules show a sun for morning and a moon for night,
        </Subtitle>
        <Subtitle from={301} durationInFrames={63}>
          with questions to ask your doctor.
        </Subtitle>
      </Track>
    </>
  );
};

export const Explain = Interactive.create({
  Component: ExplainInner,
  layout: "absolute-fill",
  schema: {},
});
