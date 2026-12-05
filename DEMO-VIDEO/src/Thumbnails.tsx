import type React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import "./fonts";
import { Backdrop } from "./components/Backdrop";
import { Chip, Tag } from "./components/Bits";
import { Mascot } from "./components/Mascot";
import { Phone } from "./components/Phone";
import { Headline, Lede } from "./components/Type";

/**
 * Cover images for the video, 1920 x 1080.
 *
 * They reuse the film's components, which animate in and only draw while their
 * timeline is running. So each cover is registered as a short composition, not
 * a one-frame still, and the image is taken from frame 200, where everything
 * has arrived (see scripts/render-thumbnails.mjs).
 */
const Cover = ({ tone, children }: { readonly tone: "dawn" | "deep"; readonly children: React.ReactNode }) => (
  <AbsoluteFill>
    <Backdrop tone={tone} />
    {children}
  </AbsoluteFill>
);

/** The app icon beside the name. */
const Wordmark = ({ size, color = "#0d1c1c", style }: { readonly size: number; readonly color?: string; readonly style?: React.CSSProperties }) => (
  <div style={{ display: "flex", alignItems: "center", gap: size * 0.24, ...style }}>
    <Img
      src={staticFile("brand/icon.png")}
      showInTimeline={false}
      style={{ width: size * 1.12, height: size * 1.12, borderRadius: size * 0.28, boxShadow: "0 24px 48px -18px rgba(11, 70, 70, 0.6)" }}
    />
    <div style={{ fontFamily: "Geist, sans-serif", fontSize: size, fontWeight: 700, letterSpacing: "-0.03em", lineHeight: 1, color }}>MediBridge</div>
  </div>
);

/** Doel says hello, with the name and the promise. */
export const ThumbnailDoel = () => (
  <Cover tone="dawn">
    <Mascot pose="happy" size={800} style={{ position: "absolute", left: 96, top: 150 }} />
    <div style={{ position: "absolute", left: 900, top: 150, width: 940 }}>
      <Wordmark size={136} />
      <Headline accent="One health timeline" style={{ marginTop: 50, fontSize: 112, width: 920 }}>
        One health timeline for the whole family.
      </Headline>
      <Lede style={{ marginTop: 30, fontFamily: "'Tiro Bangla', serif", fontSize: 56, color: "#0b5e5e" }}>আপনার পরিবারের স্বাস্থ্য, এক জায়গায়।</Lede>
      <div style={{ marginTop: 44, display: "flex", alignItems: "center", gap: 20 }}>
        <Chip style={{ fontSize: 44, padding: "18px 38px" }}>Team_Apocalypse</Chip>
        <Tag style={{ fontSize: 34, padding: "14px 28px" }}>Demo video</Tag>
      </div>
    </div>
  </Cover>
);

/** The headline on deep teal, with two real screens. */
export const ThumbnailPapers = () => (
  <Cover tone="deep">
    <Wordmark size={70} color="#ffffff" style={{ position: "absolute", left: 110, top: 104 }} />
    <Headline accent="one health timeline." accentColor="#5eead4" style={{ position: "absolute", left: 110, top: 236, width: 960, fontSize: 138, color: "#ffffff" }}>
      From loose papers to one health timeline.
    </Headline>
    <Lede style={{ position: "absolute", left: 114, top: 716, width: 900, fontSize: 48, color: "#cfe5e2" }}>For the whole family, explained in English and Bangla.</Lede>
    <Chip style={{ position: "absolute", left: 110, top: 888, fontSize: 44, padding: "18px 38px" }}>Team_Apocalypse</Chip>

    <Phone
      src={staticFile("screens/timeline-full.png")}
      dock={staticFile("screens/timeline-full-dock.png")}
      screenWidth={380}
      scroll={330}
      style={{ position: "absolute", left: 1076, top: 150, rotate: "-5deg" }}
    />
    <Phone
      src={staticFile("screens/explain-bn-full.png")}
      dock={staticFile("screens/explain-bn-full-dock.png")}
      screenWidth={380}
      scroll={330}
      style={{ position: "absolute", left: 1450, top: 96, rotate: "6deg" }}
    />
    <Mascot pose="wink" size={340} style={{ position: "absolute", left: 1290, top: 716 }} />
  </Cover>
);

/** Three screens fanned out under the name. */
export const ThumbnailScreens = () => (
  <Cover tone="dawn">
    <div style={{ position: "absolute", left: 0, right: 0, top: 70, display: "flex", justifyContent: "center" }}>
      <Wordmark size={116} />
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 226, textAlign: "center", fontFamily: "'Instrument Serif', serif", fontStyle: "italic", fontSize: 76, color: "#0b5e5e" }}>
      Your family’s health, in one place.
    </div>

    <Phone src={staticFile("screens/home.png")} screenWidth={380} style={{ position: "absolute", left: 338, top: 452, rotate: "-9deg" }} />
    <Phone
      src={staticFile("screens/blood-donors-full.png")}
      dock={staticFile("screens/blood-donors-full-dock.png")}
      screenWidth={380}
      scroll={2930}
      style={{ position: "absolute", left: 1176, top: 452, rotate: "9deg" }}
    />
    <Phone
      src={staticFile("screens/timeline-full.png")}
      dock={staticFile("screens/timeline-full-dock.png")}
      screenWidth={400}
      scroll={330}
      style={{ position: "absolute", left: 747, top: 372 }}
    />

    <Mascot pose="happy" size={440} style={{ position: "absolute", left: 40, top: 600 }} />
    <Chip style={{ position: "absolute", right: 70, top: 930, fontSize: 40, padding: "16px 34px" }}>Team_Apocalypse</Chip>
  </Cover>
);

/** The accessibility story: one app, three ways of showing it. */
export const ThumbnailEveryone = () => (
  <Cover tone="deep">
    <Wordmark size={70} color="#ffffff" style={{ position: "absolute", left: 110, top: 104 }} />
    <Headline accent="everyone." accentColor="#5eead4" style={{ position: "absolute", left: 110, top: 240, width: 720, fontSize: 168, color: "#ffffff" }}>
      Built for everyone.
    </Headline>
    <Lede style={{ position: "absolute", left: 114, top: 640, width: 700, fontSize: 46, color: "#cfe5e2" }}>Large text, read-aloud, colour-safe themes, Bangla and English.</Lede>
    <Mascot pose="front" size={250} style={{ position: "absolute", left: 110, top: 800 }} />
    <Chip style={{ position: "absolute", left: 300, top: 900, fontSize: 40, padding: "16px 34px" }}>Team_Apocalypse</Chip>

    <Phone src={staticFile("screens/home-simple.png")} screenWidth={300} style={{ position: "absolute", left: 872, top: 250 }} />
    <Phone src={staticFile("screens/home-contrast.png")} screenWidth={300} style={{ position: "absolute", left: 1212, top: 190 }} />
    <Phone src={staticFile("screens/landing-bn.png")} screenWidth={300} style={{ position: "absolute", left: 1552, top: 250 }} />
    <Tag light style={{ position: "absolute", left: 944, top: 180, fontSize: 30 }}>
      Simple Mode
    </Tag>
    <Tag light style={{ position: "absolute", left: 1282, top: 120, fontSize: 30 }}>
      High contrast
    </Tag>
    <Tag light style={{ position: "absolute", left: 1672, top: 180, fontSize: 30 }}>
      বাংলা
    </Tag>
  </Cover>
);
