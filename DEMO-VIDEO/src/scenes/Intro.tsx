import { Audio } from "@remotion/media";
import { Easing, Img, Interactive, Track, interpolate, staticFile, useCurrentFrame } from "remotion";
import "../fonts";
import { Backdrop } from "../components/Backdrop";
import { Bubble, Chip, Subtitle } from "../components/Bits";
import { Mascot } from "../components/Mascot";
import { Eyebrow, Headline, Lede } from "../components/Type";

/** Doel says hello, then the name, the promise and the team. */
const IntroInner = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <Backdrop tone="dawn" />

      <Mascot name="Doel waving" pose="happy" size={640} from={6} style={{ position: "absolute", left: 150, top: 200 }} />
      <Bubble name="Doel says hello" from={30} style={{ position: "absolute", left: 640, top: 150 }}>
        Hi, I’m Doel!
      </Bubble>

      <div style={{ position: "absolute", left: 900, top: 286, width: 900 }}>
        <Interactive.Div
          name="Logo and name"
          from={198}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 26,
            opacity: interpolate(frame, [198, 214], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            translate: interpolate(frame, [198, 222], ["0px 30px", "0px 0px"], {
              easing: Easing.spring({ damping: 200 }),
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          <Img
            name="App icon"
            src={staticFile("brand/icon.png")}
            style={{ width: 132, height: 132, borderRadius: 34, boxShadow: "0 22px 44px -18px rgba(11, 70, 70, 0.55)" }}
          />
          <div>
            <div style={{ fontFamily: "Geist, sans-serif", fontSize: 92, fontWeight: 700, letterSpacing: "-0.03em", color: "#0d1c1c", lineHeight: 1 }}>
              MediBridge
            </div>
            <div style={{ fontFamily: "'Hind Siliguri', sans-serif", fontSize: 44, fontWeight: 600, color: "#0b5e5e", lineHeight: 1.3 }}>
              মেডিব্রিজ
            </div>
          </div>
        </Interactive.Div>

        <Headline
          name="Promise"
          from={282}
          accent="one health timeline"
          style={{ fontSize: 86, marginTop: 44, width: 880 }}
        >
          From loose papers to one health timeline for the whole family.
        </Headline>

        <Lede name="English and Bangla" from={362} style={{ marginTop: 26, fontSize: 38 }}>
          Explained in English and Bangla, by text and voice.
        </Lede>
      </div>

      <Eyebrow name="Event" from={70} style={{ position: "absolute", left: 120, top: 92 }}>
        Aethermind 2026 · Medical &amp; Healthcare
      </Eyebrow>

      <Chip name="Team" from={236} tint="#d97706" style={{ position: "absolute", right: 120, top: 76 }}>
        Team_Apocalypse
      </Chip>

      <Track name="Voice">
        <Audio name="Meet Doel" src={staticFile("voice/intro-1.wav")} from={45} />
        <Audio name="This is MediBridge" src={staticFile("voice/intro-2.wav")} from={211} />
      </Track>
      <Track name="Captions">
        <Subtitle from={45} durationInFrames={80}>
          Meet Doel, your family’s health companion,
        </Subtitle>
        <Subtitle from={125} durationInFrames={75}>
          named after Bangladesh’s national bird.
        </Subtitle>
        <Subtitle from={211} durationInFrames={76}>
          This is MediBridge, by Team Apocalypse:
        </Subtitle>
        <Subtitle from={287} durationInFrames={74}>
          one health timeline for the whole family,
        </Subtitle>
        <Subtitle from={361} durationInFrames={64}>
          explained in English and Bangla.
        </Subtitle>
      </Track>
    </>
  );
};

export const Intro = Interactive.create({
  Component: IntroInner,
  layout: "absolute-fill",
  schema: {},
});
