import { Audio } from "@remotion/media";
import { Easing, Img, Interactive, Track, interpolate, staticFile, useCurrentFrame } from "remotion";
import "../fonts";
import { Backdrop } from "../components/Backdrop";
import { Chip, Subtitle } from "../components/Bits";
import { Mascot } from "../components/Mascot";
import { Lede } from "../components/Type";

/** The name, the promise in Bangla and English, and the team. */
const OutroInner = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <Backdrop tone="deep" />

      <Mascot name="Doel" pose="happy" size={560} from={8} style={{ position: "absolute", left: 150, top: 250 }} />

      <Interactive.Div
        name="Logo and name"
        from={14}
        style={{
          position: "absolute",
          left: 800,
          top: 196,
          display: "flex",
          alignItems: "center",
          gap: 30,
          opacity: interpolate(frame, [14, 30], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          translate: interpolate(frame, [14, 40], ["0px 34px", "0px 0px"], {
            easing: Easing.spring({ damping: 200 }),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        <Img
          name="App icon"
          src={staticFile("brand/icon.png")}
          style={{ width: 150, height: 150, borderRadius: 38, boxShadow: "0 26px 50px -18px rgba(0, 0, 0, 0.6)" }}
        />
        <div style={{ fontFamily: "Geist, sans-serif", fontSize: 124, fontWeight: 700, letterSpacing: "-0.03em", lineHeight: 1, color: "#ffffff" }}>
          MediBridge
        </div>
      </Interactive.Div>

      <Lede
        name="Promise in Bangla"
        from={44}
        style={{ position: "absolute", left: 800, top: 392, fontFamily: "'Tiro Bangla', serif", fontSize: 70, lineHeight: 1.3, color: "#99f6e4" }}
      >
        আপনার পরিবারের স্বাস্থ্য, এক জায়গায়।
      </Lede>
      <Lede
        name="Promise in English"
        from={58}
        style={{ position: "absolute", left: 800, top: 506, fontFamily: "'Instrument Serif', serif", fontStyle: "italic", fontSize: 62, color: "#ffffff" }}
      >
        Your family’s health, in one place.
      </Lede>

      <Chip name="Team" from={116} tint="#d97706" style={{ position: "absolute", left: 800, top: 640, fontSize: 46, padding: "18px 40px" }}>
        Team_Apocalypse
      </Chip>
      <Lede name="Event" from={130} style={{ position: "absolute", left: 800, top: 752, fontSize: 32, color: "#cfe5e2" }}>
        Aethermind 2026 · Track 2.2 Medical &amp; Healthcare
      </Lede>
      <Lede name="Goals" from={150} style={{ position: "absolute", left: 800, top: 806, fontSize: 32, color: "#cfe5e2" }}>
        SDG 3.8 health coverage · 3.4 chronic disease · 10.2 inclusion
      </Lede>
      <Lede name="Link" from={166} style={{ position: "absolute", left: 800, top: 860, fontSize: 32, fontWeight: 600, color: "#fbbf24" }}>
        medibridge-tan-three.vercel.app
      </Lede>

      <Lede name="Small print" from={190} style={{ position: "absolute", left: 120, right: 120, bottom: 54, fontSize: 25, textAlign: "center", color: "#a2b5b7" }}>
        Round 1 prototype. Every patient and record shown is invented. Doel’s artwork and the narrator’s voice are AI-generated.
      </Lede>

      <Track name="Voice">
        <Audio name="Your family's health" src={staticFile("voice/outro-1.wav")} from={20} />
        <Audio name="Team Apocalypse" src={staticFile("voice/outro-2.wav")} from={113} />
      </Track>
      <Track name="Captions">
        <Subtitle from={20} durationInFrames={82}>
          MediBridge. Your family’s health, in one place.
        </Subtitle>
        <Subtitle from={113} durationInFrames={65}>
          Made with care, by Team Apocalypse.
        </Subtitle>
      </Track>
    </>
  );
};

export const Outro = Interactive.create({
  Component: OutroInner,
  layout: "absolute-fill",
  schema: {},
});
