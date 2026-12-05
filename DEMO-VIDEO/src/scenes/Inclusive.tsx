import { Audio } from "@remotion/media";
import {
  AArrowUp,
  Accessibility,
  BookOpenText,
  Contrast,
  Focus,
  Hand,
  Keyboard,
  Languages,
  Mic,
  Palette,
  Shapes,
  Speech,
  Volume2,
  Wind,
} from "lucide-react";
import { Easing, Interactive, Track, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Backdrop } from "../components/Backdrop";
import { Bubble, Chip, Subtitle, Tag } from "../components/Bits";
import { Mascot } from "../components/Mascot";
import { Phone } from "../components/Phone";
import { Eyebrow, Headline } from "../components/Type";

/**
 * Module 9: accessibility and comfort.
 * The left phone is the app's one settings panel, scrolling to each setting as it is named.
 * The two phones beside it show what that setting does to a real screen.
 */
const InclusiveInner = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <Backdrop tone="deep" />

      <Eyebrow name="Section" from={8} style={{ position: "absolute", left: 120, top: 92, color: "#a2d8d0" }}>
        06 · Accessibility and comfort
      </Eyebrow>
      <Headline name="Headline" from={20} accent="everyone." accentColor="#5eead4" style={{ position: "absolute", left: 120, top: 144, width: 640, fontSize: 104, color: "#ffffff" }}>
        Built for everyone.
      </Headline>

      {/* Each setting joins the list as the narrator names it. */}
      <div style={{ position: "absolute", left: 120, top: 396, width: 664, display: "flex", flexWrap: "wrap", gap: 12 }}>
        <Chip name="Simple Mode" from={96} compact tint="#0b5e5e" icon={<Hand size={24} />}>
          Simple Mode
        </Chip>
        <Chip name="Read aloud" from={297} compact tint="#a14a07" icon={<Volume2 size={24} />}>
          Read aloud
        </Chip>
        <Chip name="Voice questions" from={356} compact tint="#64748b" icon={<Mic size={24} />}>
          Voice · next
        </Chip>
        <Chip name="Colour-safe themes" from={463} compact tint="#1d4ed8" icon={<Palette size={24} />}>
          Colour-safe themes
        </Chip>
        <Chip name="Shapes" from={519} compact tint="#b91c1c" icon={<Shapes size={24} />}>
          Shapes carry meaning
        </Chip>
        <Chip name="Text size" from={612} compact tint="#0b5e5e" icon={<AArrowUp size={26} />}>
          Text to 200%
        </Chip>
        <Chip name="High contrast" from={671} compact tint="#0d1c1c" icon={<Contrast size={24} />}>
          High contrast
        </Chip>
        <Chip name="Dyslexia" from={709} compact tint="#a14a07" icon={<BookOpenText size={24} />}>
          Dyslexia font
        </Chip>
        <Chip name="Focus Mode" from={757} compact tint="#1d4ed8" icon={<Focus size={24} />}>
          Focus Mode
        </Chip>
        <Chip name="Reduced motion" from={789} compact tint="#64748b" icon={<Wind size={24} />}>
          Reduced motion
        </Chip>
        <Chip name="Keyboard" from={861} compact tint="#0b5e5e" icon={<Keyboard size={24} />}>
          Keyboard
        </Chip>
        <Chip name="Screen reader" from={879} compact tint="#b91c1c" icon={<Speech size={24} />}>
          Screen reader
        </Chip>
        <Chip name="Languages" from={914} compact tint="#a14a07" icon={<Languages size={24} />}>
          বাংলা + English
        </Chip>
        <Chip name="WCAG" from={944} compact tint="#0d1c1c" icon={<Accessibility size={24} />}>
          WCAG 2.2 AA target
        </Chip>
      </div>

      {/* The settings panel, for the whole scene. */}
      <Phone
        name="Phone: settings panel"
        from={24}
        src={staticFile("screens/accessibility-full.png")}
        dock={staticFile("screens/accessibility-full-dock.png")}
        screenWidth={290}
        scroll={interpolate(
          frame,
          [30, 90, 100, 150, 244, 290, 421, 466, 600, 640, 748, 780, 786, 812, 834, 880],
          [0, 190, 190, 1660, 1660, 2170, 2170, 950, 950, 1140, 1140, 2820, 2820, 3990, 3990, 4310],
          {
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
              Easing.linear,
              Easing.bezier(0.45, 0, 0.2, 1),
              Easing.linear,
              Easing.bezier(0.45, 0, 0.2, 1),
              Easing.linear,
              Easing.bezier(0.45, 0, 0.2, 1),
            ],
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          },
        )}
        style={{ position: "absolute", left: 800, top: 214 }}
      />
      <Tag name="Label: settings" from={36} light style={{ position: "absolute", left: 838, top: 152 }}>
        One settings panel
      </Tag>

      {/* Before the first setting: Doel, with the panel's own headline. */}
      <Mascot name="Doel" pose="front" size={470} from={30} durationInFrames={76} style={{ position: "absolute", left: 1330, top: 330 }} />
      <Bubble name="Doel: make it your own" from={46} durationInFrames={60} style={{ position: "absolute", left: 1210, top: 236 }}>
        Make the app your own.
      </Bubble>

      {/* Middle phone. */}
      <Phone name="Middle: standard home" from={100} durationInFrames={162} src={staticFile("screens/home.png")} screenWidth={290} style={{ position: "absolute", left: 1146, top: 214 }} />
      <Phone name="Middle: listen in Bangla" from={246} durationInFrames={193} src={staticFile("screens/home-simple-bn.png")} screenWidth={290} style={{ position: "absolute", left: 1146, top: 214 }} />
      <Phone name="Middle: red-green safe" from={423} durationInFrames={205} src={staticFile("screens/theme-cvd-rg.png")} screenWidth={290} style={{ position: "absolute", left: 1146, top: 214 }} />
      <Phone name="Middle: text at 200%" from={612} durationInFrames={113} src={staticFile("screens/home-text-200.png")} screenWidth={290} style={{ position: "absolute", left: 1146, top: 214 }} />
      <Phone name="Middle: dyslexia-friendly" from={709} durationInFrames={203} src={staticFile("screens/home-dyslexia.png")} screenWidth={290} style={{ position: "absolute", left: 1146, top: 214 }} />
      <Phone name="Middle: Bangla" from={896} src={staticFile("screens/landing-bn.png")} screenWidth={290} style={{ position: "absolute", left: 1146, top: 214 }} />

      <Track name="Middle labels">
        <Tag from={106} durationInFrames={146} light style={{ position: "absolute", left: 1232, top: 152 }}>
          Standard
        </Tag>
        <Tag from={252} durationInFrames={177} light style={{ position: "absolute", left: 1160, top: 152 }}>
          Listen on every screen
        </Tag>
        <Tag from={429} durationInFrames={189} light style={{ position: "absolute", left: 1206, top: 152 }}>
          Red-green safe
        </Tag>
        <Tag from={618} durationInFrames={97} light style={{ position: "absolute", left: 1216, top: 152 }}>
          Text at 200%
        </Tag>
        <Tag from={715} durationInFrames={187} light style={{ position: "absolute", left: 1164, top: 152 }}>
          Dyslexia-friendly font
        </Tag>
        <Tag from={902} light style={{ position: "absolute", left: 1256, top: 152 }}>
          বাংলা
        </Tag>
      </Track>

      {/* Right phone. */}
      <Phone name="Right: Simple Mode" from={112} durationInFrames={156} src={staticFile("screens/home-simple.png")} screenWidth={290} style={{ position: "absolute", left: 1492, top: 214 }} />
      <Phone name="Right: read aloud" from={252} durationInFrames={227} src={staticFile("screens/explain.png")} screenWidth={290} style={{ position: "absolute", left: 1492, top: 214 }} />
      <Phone name="Right: blue-yellow safe" from={463} durationInFrames={72} src={staticFile("screens/theme-cvd-by.png")} screenWidth={290} style={{ position: "absolute", left: 1492, top: 214 }} />
      <Phone name="Right: monochrome" from={519} durationInFrames={168} src={staticFile("screens/theme-mono.png")} screenWidth={290} style={{ position: "absolute", left: 1492, top: 214 }} />
      <Phone name="Right: high contrast" from={671} durationInFrames={273} src={staticFile("screens/home-contrast.png")} screenWidth={290} style={{ position: "absolute", left: 1492, top: 214 }} />
      <Phone name="Right: English" from={928} src={staticFile("screens/landing.png")} screenWidth={290} style={{ position: "absolute", left: 1492, top: 214 }} />

      <Track name="Right labels">
        <Tag from={118} durationInFrames={140} light style={{ position: "absolute", left: 1562, top: 152 }}>
          Simple Mode
        </Tag>
        <Tag from={258} durationInFrames={211} light style={{ position: "absolute", left: 1528, top: 152 }}>
          Doel reads it aloud
        </Tag>
        <Tag from={469} durationInFrames={56} light style={{ position: "absolute", left: 1548, top: 152 }}>
          Blue-yellow safe
        </Tag>
        <Tag from={525} durationInFrames={152} light style={{ position: "absolute", left: 1572, top: 152 }}>
          Monochrome
        </Tag>
        <Tag from={677} durationInFrames={257} light style={{ position: "absolute", left: 1566, top: 152 }}>
          High contrast
        </Tag>
        <Tag from={934} light style={{ position: "absolute", left: 1596, top: 152 }}>
          English
        </Tag>
      </Track>

      <Track name="Voice">
        <Audio name="Built for everyone" src={staticFile("voice/inclusive-1.wav")} from={20} />
        <Audio name="Simple Mode" src={staticFile("voice/inclusive-2.wav")} from={96} />
        <Audio name="Read aloud" src={staticFile("voice/inclusive-3.wav")} from={244} />
        <Audio name="Colour blindness" src={staticFile("voice/inclusive-4.wav")} from={421} />
        <Audio name="Text, contrast, focus" src={staticFile("voice/inclusive-5.wav")} from={605} />
        <Audio name="Keyboard and languages" src={staticFile("voice/inclusive-6.wav")} from={834} />
      </Track>
      <Track name="Captions">
        <Subtitle from={20} durationInFrames={65}>
          And MediBridge is built for everyone.
        </Subtitle>
        <Subtitle from={96} durationInFrames={75}>
          Simple Mode gives older users large buttons
        </Subtitle>
        <Subtitle from={171} durationInFrames={62}>
          and one action per screen.
        </Subtitle>
        <Subtitle from={244} durationInFrames={104}>
          For people who cannot read, every screen can be read aloud,
        </Subtitle>
        <Subtitle from={348} durationInFrames={62}>
          and voice questions are coming next.
        </Subtitle>
        <Subtitle from={421} durationInFrames={92}>
          For colour blindness, there are three colour-safe themes,
        </Subtitle>
        <Subtitle from={513} durationInFrames={81}>
          and shapes carry the meaning, never colour alone.
        </Subtitle>
        <Subtitle from={605} durationInFrames={47}>
          Text grows to two hundred percent,
        </Subtitle>
        <Subtitle from={652} durationInFrames={103}>
          with high contrast, a dyslexia-friendly font,
        </Subtitle>
        <Subtitle from={755} durationInFrames={68}>
          Focus Mode and reduced motion.
        </Subtitle>
        <Subtitle from={834} durationInFrames={60}>
          And it works fully by keyboard and screen reader,
        </Subtitle>
        <Subtitle from={894} durationInFrames={68}>
          in Bangla and in English.
        </Subtitle>
      </Track>
    </>
  );
};

export const Inclusive = Interactive.create({
  Component: InclusiveInner,
  layout: "absolute-fill",
  schema: {},
});
