import type React from "react";
import { Easing, Interactive, interpolate, useCurrentFrame, type InteractivitySchema } from "remotion";
import { SANS } from "../fonts";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const pop = Easing.spring({ damping: 14, stiffness: 140, mass: 0.7 });

/* ------------------------------------------------------------------ */
/* Chip: a pill with an icon and a short label. Pops in.                */

type ChipProps = {
  readonly children: React.ReactNode;
  readonly icon?: React.ReactNode;
  /** Colour of the icon tile. */
  readonly tint?: string;
  /** A smaller chip, for long lists. */
  readonly compact?: boolean;
  readonly style?: React.CSSProperties;
};

const ChipInner = ({ children, icon, tint = "#0b5e5e", compact = false, style }: ChipProps) => {
  const frame = useCurrentFrame();
  const tile = compact ? 42 : 58;
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: compact ? 12 : 18,
        padding: icon ? (compact ? "9px 20px 9px 9px" : "14px 30px 14px 14px") : compact ? "11px 22px" : "16px 30px",
        borderRadius: 999,
        background: "rgba(255, 255, 255, 0.94)",
        border: "1.5px solid rgba(11, 94, 94, 0.14)",
        boxShadow: "0 1px 1px rgba(13, 28, 28, 0.04), 0 14px 34px -14px rgba(13, 28, 28, 0.24)",
        fontFamily: SANS,
        fontSize: compact ? 26 : 34,
        fontWeight: 600,
        color: "#0d1c1c",
        whiteSpace: "nowrap",
        opacity: interpolate(frame, [0, 8], [0, 1], clamp),
        scale: interpolate(frame, [0, 18], [0.7, 1], { easing: pop, output: "perceptual-scale", ...clamp }),
        ...style,
      }}
    >
      {icon ? (
        <span
          style={{
            display: "grid",
            placeItems: "center",
            width: tile,
            height: tile,
            borderRadius: 99,
            background: tint,
            color: "#ffffff",
            flex: "none",
          }}
        >
          {icon}
        </span>
      ) : null}
      {children}
    </div>
  );
};

const chipSchema = {
  ...Interactive.textSchema,
  ...Interactive.childrenSchema,
  tint: { type: "color", default: "#0b5e5e", description: "Icon colour" },
  compact: { type: "boolean", default: false, description: "Compact" },
} as const satisfies InteractivitySchema;

export const Chip = Interactive.create({ Component: ChipInner, layout: "none", schema: chipSchema });

/* ------------------------------------------------------------------ */
/* Tag: a small label, for naming a phone or a card.                    */

type TagProps = {
  readonly children: React.ReactNode;
  /** Light text on a dark pill (the default), or dark text on a white pill. */
  readonly light?: boolean;
  readonly style?: React.CSSProperties;
};

const TagInner = ({ children, light = false, style }: TagProps) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        padding: "9px 22px",
        borderRadius: 999,
        background: light ? "#ffffff" : "#0d1c1c",
        color: light ? "#0d1c1c" : "#ffffff",
        fontFamily: SANS,
        fontSize: 26,
        fontWeight: 600,
        whiteSpace: "nowrap",
        boxShadow: "0 12px 26px -14px rgba(13, 28, 28, 0.5)",
        opacity: interpolate(frame, [0, 10], [0, 1], clamp),
        translate: interpolate(frame, [0, 18], ["0px 14px", "0px 0px"], { easing: Easing.spring({ damping: 200 }), ...clamp }),
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export const Tag = Interactive.create({
  Component: TagInner,
  layout: "none",
  schema: {
    ...Interactive.textSchema,
    ...Interactive.childrenSchema,
    light: { type: "boolean", default: false, description: "White pill" },
  } as const satisfies InteractivitySchema,
});

/* ------------------------------------------------------------------ */
/* Card: a white panel that rises into place. Holds any layout.         */

type CardProps = { readonly children?: React.ReactNode; readonly style?: React.CSSProperties };

const CardInner = ({ children, style }: CardProps) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        boxSizing: "border-box",
        borderRadius: 36,
        background: "rgba(255, 255, 255, 0.94)",
        border: "1.5px solid rgba(11, 94, 94, 0.1)",
        boxShadow: "0 1px 1px rgba(13, 28, 28, 0.04), 0 30px 60px -28px rgba(13, 28, 28, 0.3)",
        fontFamily: SANS,
        color: "#0d1c1c",
        opacity: interpolate(frame, [0, 12], [0, 1], clamp),
        translate: interpolate(frame, [0, 24], ["0px 46px", "0px 0px"], { easing: Easing.spring({ damping: 200 }), ...clamp }),
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export const Card = Interactive.create({
  Component: CardInner,
  layout: "none",
  schema: { ...Interactive.backgroundSchema, ...Interactive.borderRadiusSchema } as const satisfies InteractivitySchema,
});

/* ------------------------------------------------------------------ */
/* Bubble: Doel's speech bubble.                                        */

type BubbleProps = { readonly children: React.ReactNode; readonly style?: React.CSSProperties };

const BubbleInner = ({ children, style }: BubbleProps) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        padding: "20px 34px",
        borderRadius: "34px 34px 34px 8px",
        background: "#ffffff",
        boxShadow: "0 18px 40px -16px rgba(13, 28, 28, 0.35)",
        fontFamily: SANS,
        fontSize: 40,
        fontWeight: 600,
        color: "#0d1c1c",
        whiteSpace: "nowrap",
        transformOrigin: "0% 100%",
        opacity: interpolate(frame, [0, 6], [0, 1], clamp),
        scale: interpolate(frame, [0, 16], [0.4, 1], { easing: pop, output: "perceptual-scale", ...clamp }),
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export const Bubble = Interactive.create({
  Component: BubbleInner,
  layout: "none",
  schema: { ...Interactive.textSchema, ...Interactive.childrenSchema } as const satisfies InteractivitySchema,
});

/* ------------------------------------------------------------------ */
/* Subtitle: the narration as text, for anyone watching without sound.  */

type SubtitleProps = { readonly children: string; readonly style?: React.CSSProperties };

const SubtitleInner = ({ children, style }: SubtitleProps) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 44,
        display: "flex",
        justifyContent: "center",
        opacity: interpolate(frame, [0, 4], [0, 1], clamp),
        ...style,
      }}
    >
      <div
        style={{
          maxWidth: 1500,
          padding: "14px 34px 16px",
          borderRadius: 20,
          background: "rgba(8, 26, 26, 0.86)",
          border: "1.5px solid rgba(255, 255, 255, 0.16)",
          fontFamily: SANS,
          fontSize: 38,
          fontWeight: 500,
          lineHeight: 1.3,
          color: "#ffffff",
          textAlign: "center",
        }}
      >
        {children}
      </div>
    </div>
  );
};

export const Subtitle = Interactive.create({
  Component: SubtitleInner,
  layout: "none",
  schema: { children: { type: "string", default: "", description: "Caption" } } as const satisfies InteractivitySchema,
});
