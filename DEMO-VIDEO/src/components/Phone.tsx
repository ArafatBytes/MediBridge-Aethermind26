import type React from "react";
import { Easing, Img, Interactive, interpolate, useCurrentFrame, type InteractivitySchema } from "remotion";

type PhoneProps = {
  /** A screenshot of the app, 390 CSS px wide. A tall one can be scrolled. */
  readonly src: string;
  /** The app's bottom dock, saved on its own, pinned to the foot of the screen. */
  readonly dock?: string;
  /** Width of the screen in video px. The body adds its bezel around it. */
  readonly screenWidth?: number;
  /** How far the page is scrolled, in the app's own px. */
  readonly scroll?: number;
  readonly style?: React.CSSProperties;
};

const BEZEL = 13;

const PhoneInner = ({ src, dock, screenWidth = 360, scroll = 0, style }: PhoneProps) => {
  const frame = useCurrentFrame();
  const screenHeight = Math.round((screenWidth * 844) / 390);
  const radius = Math.round(screenWidth * 0.135);
  return (
    <div style={{ width: screenWidth + BEZEL * 2, height: screenHeight + BEZEL * 2, ...style }}>
      <div
        style={{
          width: "100%",
          height: "100%",
          boxSizing: "border-box",
          padding: BEZEL,
          borderRadius: radius + BEZEL,
          background: "linear-gradient(145deg, #2b3a3a 0%, #0d1c1c 45%, #162b2b 100%)",
          boxShadow:
            "0 2px 4px rgba(13, 28, 28, 0.2), 0 50px 90px -30px rgba(11, 70, 70, 0.55), inset 0 0 0 2px rgba(255, 255, 255, 0.08)",
          opacity: interpolate(frame, [0, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          translate: interpolate(frame, [0, 26], ["0px 70px", "0px 0px"], {
            easing: Easing.spring({ damping: 200 }),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        <div
          style={{
            position: "relative",
            width: screenWidth,
            height: screenHeight,
            borderRadius: radius,
            overflow: "hidden",
            background: "#f2f4f3",
          }}
        >
          <Img
            src={src}
            showInTimeline={false}
            style={{
              display: "block",
              width: screenWidth,
              translate: `0px ${(-scroll * screenWidth) / 390}px`,
            }}
          />
          {dock ? (
            <Img src={dock} showInTimeline={false} style={{ position: "absolute", left: 0, bottom: 0, width: screenWidth }} />
          ) : null}
          <div
            style={{
              position: "absolute",
              top: screenWidth * 0.028,
              left: "50%",
              translate: "-50% 0px",
              width: screenWidth * 0.27,
              height: screenWidth * 0.075,
              borderRadius: 999,
              background: "#0d1c1c",
            }}
          />
        </div>
      </div>
    </div>
  );
};

const phoneSchema = {
  src: { type: "asset", default: "", description: "Screenshot" },
  screenWidth: { type: "number", default: 360, min: 120, max: 900, step: 1, description: "Screen width", hiddenFromList: false },
  scroll: { type: "number", default: 0, min: 0, step: 1, description: "Scroll (app px)", hiddenFromList: false },
} as const satisfies InteractivitySchema;

/** A phone showing one screen of the MediBridge prototype. It rises into place when it appears. */
export const Phone = Interactive.create({
  Component: PhoneInner,
  layout: "none",
  schema: phoneSchema,
});
