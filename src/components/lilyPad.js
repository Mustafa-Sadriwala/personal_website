import * as React from "react";
import { useStyletron } from "baseui";

// Lily pad: each section floats on an opaque, organically-shaped pad
// with a darker rim and a soft highlight, so text contrast holds over
// every frame of the animated pond. Pads tilt slightly, like the real
// thing, and the pond stays visible in the water around them.
export default function LilyPad({ lightTheme, tilt, children }) {
  const [css] = useStyletron();
  const pad = css({
    position: "relative",
    width: "min(94vw, 1150px)",
    marginLeft: "auto",
    marginRight: "auto",
    padding: "52px min(5vw, 56px) 48px",
    backgroundColor: lightTheme ? "#B3D2A1" : "#1B331A",
    borderRadius: "64px 140px 72px 130px / 130px 72px 140px 64px",
    transform: `rotate(${tilt || "0deg"})`,
    boxShadow: lightTheme
      ? "inset 0 0 0 6px #4A7F3E, 0 14px 34px rgba(27, 51, 26, 0.35)"
      : "inset 0 0 0 6px rgba(0, 0, 0, 0.45), 0 14px 34px rgba(0, 0, 0, 0.6)",
    "::before": {
      content: '""',
      position: "absolute",
      top: "24px",
      left: "8%",
      width: "34%",
      height: "70px",
      borderRadius: "50%",
      background: lightTheme
        ? "radial-gradient(ellipse at center, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0) 70%)"
        : "radial-gradient(ellipse at center, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0) 70%)",
      pointerEvents: "none",
    },
  });
  return <div className={pad}>{children}</div>;
}
