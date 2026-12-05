import type React from "react";
import { Easing, Interactive, interpolate, useCurrentFrame, type InteractivitySchema } from "remotion";
import { SANS, SERIF } from "../fonts";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/* ------------------------------------------------------------------ */
/* Headline: the app's editorial serif, revealed a word at a time.      */

type HeadlineProps = {
  /** The text. A line break in it starts a new line. */
  readonly children: string;
  /** Part of the text to set in italic, in the accent colour. */
  readonly accent?: string;
  readonly accentColor?: string;
  readonly style?: React.CSSProperties;
};

const HeadlineInner = ({ children, accent = "", accentColor = "#0b5e5e", style }: HeadlineProps) => {
  const frame = useCurrentFrame();
  const at = accent ? children.indexOf(accent) : -1;
  const parts =
    at < 0
      ? [{ text: children, accented: false }]
      : [
          { text: children.slice(0, at), accented: false },
          { text: accent, accented: true },
          { text: children.slice(at + accent.length), accented: false },
        ];
  let index = 0;
  return (
    <div
      style={{
        fontFamily: SERIF,
        fontSize: 96,
        lineHeight: 1.06,
        letterSpacing: "-0.015em",
        color: "#0d1c1c",
        margin: 0,
        textWrap: "balance",
        ...style,
      }}
    >
      {parts.flatMap((part) =>
        part.text
          .split(/(\s+)/)
          .filter(Boolean)
          .map((word, position) => {
            if (/[\r\n]/.test(word)) return <br key={`break-${position}`} />;
            if (/^\s+$/.test(word)) return " ";
            const start = index++ * 3;
            return (
              <span key={start} style={{ display: "inline-block", overflow: "hidden", verticalAlign: "bottom", paddingBottom: "0.12em", marginBottom: "-0.12em" }}>
                <span
                  style={{
                    display: "inline-block",
                    fontStyle: part.accented ? "italic" : "normal",
                    color: part.accented ? accentColor : undefined,
                    paddingRight: part.accented ? "0.06em" : 0,
                    opacity: interpolate(frame, [start, start + 8], [0, 1], clamp),
                    translate: interpolate(frame, [start, start + 20], ["0px 0.7em", "0px 0em"], {
                      easing: Easing.bezier(0.16, 1, 0.3, 1),
                      ...clamp,
                    }),
                  }}
                >
                  {word}
                </span>
              </span>
            );
          }),
      )}
    </div>
  );
};

const headlineSchema = {
  ...Interactive.textSchema,
  children: { type: "string", default: "", description: "Text" },
  accent: { type: "string", default: "", description: "Italic part" },
  accentColor: { type: "color", default: "#0b5e5e", description: "Accent colour" },
} as const satisfies InteractivitySchema;

export const Headline = Interactive.create({ Component: HeadlineInner, layout: "none", schema: headlineSchema });

/* ------------------------------------------------------------------ */
/* Eyebrow: the small spaced label with an amber dot, as in the app.    */

type EyebrowProps = { readonly children: string; readonly style?: React.CSSProperties };

const EyebrowInner = ({ children, style }: EyebrowProps) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 14,
        fontFamily: SANS,
        fontSize: 26,
        fontWeight: 600,
        letterSpacing: "0.2em",
        textTransform: "uppercase",
        color: "#4f5f5c",
        opacity: interpolate(frame, [0, 12], [0, 1], clamp),
        translate: interpolate(frame, [0, 18], ["-18px 0px", "0px 0px"], { easing: Easing.bezier(0.16, 1, 0.3, 1), ...clamp }),
        ...style,
      }}
    >
      <span style={{ width: 11, height: 11, borderRadius: 99, background: "#d97706", flex: "none" }} />
      {children}
    </div>
  );
};

const textOnlySchema = {
  ...Interactive.textSchema,
  children: { type: "string", default: "", description: "Text" },
} as const satisfies InteractivitySchema;

export const Eyebrow = Interactive.create({ Component: EyebrowInner, layout: "none", schema: textOnlySchema });

/* ------------------------------------------------------------------ */
/* Lede: supporting text that fades up.                                 */

type LedeProps = { readonly children: React.ReactNode; readonly style?: React.CSSProperties };

const LedeInner = ({ children, style }: LedeProps) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        fontFamily: SANS,
        fontSize: 40,
        lineHeight: 1.38,
        color: "#4f5f5c",
        opacity: interpolate(frame, [0, 14], [0, 1], clamp),
        translate: interpolate(frame, [0, 22], ["0px 22px", "0px 0px"], { easing: Easing.bezier(0.16, 1, 0.3, 1), ...clamp }),
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export const Lede = Interactive.create({
  Component: LedeInner,
  layout: "none",
  schema: { ...Interactive.textSchema, ...Interactive.childrenSchema } as const satisfies InteractivitySchema,
});
